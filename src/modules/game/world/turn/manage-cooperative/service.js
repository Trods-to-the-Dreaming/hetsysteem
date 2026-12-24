// Utils
import knex from '#utils/db.js';
import { 
	BadRequestError,
	BusinessError
} from '#utils/errors.js';

// Game
import { GAME_ERROR } from '#modules/game/error.js';
import { COOPERATIVE } from '#modules/game/rules.js';
import { findTurnForUpdate } from '#modules/game/world/turn/repository.js';

// Manage cooperative
import {
	findCharacter,
	findCharacterByName,
	findCooperative,
	findCooperativeByName,
	findCooperativeByMember,
	insertCooperative,
	updateCooperative,
	updateCooperatives,
	deleteUnreferencedCooperative,
	listAllCooperativeStates,
	findCooperativeStateForUpdate,
	hasCooperativeState,
	
	listAllLeaveActions,
	truncateLeaveActions,
	hasLeaveAction,
	insertLeaveAction,
	deleteLeaveAction,
	
	listAllInviteActions,
	truncateInviteActions,
	findInviteActions,
	insertInviteActions,
	deleteInviteActions,
	
	listAllChosenJoinActions,
	listAllRandomJoinActions,
	truncateJoinActions,
	findJoinAction,
	insertJoinAction,
	deleteJoinAction,
	
	listAllFoundActions,
	truncateFoundActions,
	findFoundAction,
	insertFoundAction,
	deleteFoundAction,
	
	countMemberships,
	insertMembership,
	deleteMembership
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_LEAVE	   			 = 'Ongeldige leave';
const MSG_INVALID_INVITE   			 = 'Ongeldige invite';
const MSG_INVALID_JOIN	   			 = 'Ongeldige join';
const MSG_INVALID_FOUND	   			 = 'Ongeldige found';
const MSG_INVALID_MANAGE_COOPERATIVE = 'Ongeldige manage cooperative';

// Reserve cooperative name
async function reclaimCooperative({ worldId,
									cooperativeName,
									trx }) {
	const cooperative = await findCooperativeByName({
		worldId,
		cooperativeName,
		trx
	});

	if (!cooperative?.is_reclaimable)
		return null;

	await updateCooperative({
		cooperativeId: cooperative.id,
		isReclaimable: false,
		trx
	});

	return {
		id: cooperative.id,
		name: cooperative.name
	};
}

// Process
async function processLeaveActions(trx) {
	const actions = await listAllLeaveActions(trx);
	
	for (const { memberId } of actions) {
		await deleteMembership({
			memberId,
			trx
		});
	}
	
	await truncateLeaveActions(trx);
}

async function processJoinAndInviteActions(trx) {
	const chosenJoinActions = await listAllChosenJoinActions(trx);
	const randomJoinActions = await listAllRandomJoinActions(trx);
	const inviteActions = await listAllInviteActions(trx);
	const cooperativeStates = await listAllCooperativeStates(trx);
	
	const invitations = new Set(
		inviteActions.map(
			action => `${action.inviteeId}:${action.cooperativeId}`
		)
	);
	
	const cooperatives = new Map(
		cooperativeStates.map(cooperative => [
			cooperative.cooperativeId,
			{
				...cooperative,
				availablePlaces: Number(cooperative.availablePlaces)
			}
		])
	);
	
	for (const { 
			applicantId, 
			cooperativeId 
		} of chosenJoinActions) {
		const cooperative = cooperatives.get(cooperativeId);
		
		if (cooperative.availablePlaces <= 0) continue;
		
		const isInvited = invitations.has(`${applicantId}:${cooperativeId}`);
		
		if (!isInvited) continue;

		await insertMembership({
			memberId: applicantId,
			cooperativeId,
			trx
		});
		
		cooperative.availablePlaces--;
	}
	
	const openCooperatives = [...cooperatives.values()].filter(
		cooperative => cooperative.isOpen && cooperative.availablePlaces > 0
	 );

	
	for (const { applicantId } of randomJoinActions) {
		if (openCooperatives.length === 0) break;
		
		const randomIndex = Math.floor(
			Math.random() * openCooperatives.length
		);
			
		const cooperative = openCooperatives[randomIndex];
		
		await insertMembership({
			memberId: applicantId,
			cooperativeId: cooperative.cooperativeId,
			trx
		});
		
		cooperative.availablePlaces--;
		
		if (cooperative.availablePlaces === 0) {
			openCooperatives.splice(randomIndex, 1);
		}
	}
	
	await truncateJoinActions(trx);
	await truncateInviteActions(trx);
}

async function processFoundActions(trx) {
	const actions = await listAllFoundActions(trx);

	for (const { 
			founderId, 
			cooperativeId, 
			isOpen, 
			capacity 
		} of actions) {
		await insertCooperativeState({
			cooperativeId,
			isOpen,
			capacity,
			trx
		});
		
		await insertMembership({
			memberId: founderId,
			cooperativeId: cooperativeId,
			trx
		});
	}
	
	await truncateFoundActions(trx);
}

//===============================================================================================//

export const URL = {
	key: 'manageCooperative',
	url: '/game/world/turn/manage-cooperative'
}

// Load
export async function loadActions({ characterId,
									trx }) {
	if (characterId === null) {
		return {
            leave: null,
            invite: [],
            join: null,
            found: null
        };
	}
	
	const [
		leaveExists,
		invite,
		join,
		found
	] = await Promise.all([
		hasLeaveAction({ memberId: characterId, trx }),
		findInviteActions({ inviterId: characterId, trx }),
		findJoinAction({ applicantId: characterId, trx }),
		findFoundAction({ founderId: characterId, trx })
	]);

	return {
		leave: leaveExists ? true : null,
		invite,
		join: join ?? null,
		found: found ?? null
	};
}

// Save
export async function saveActions({ characterId,
									actions,
									trx }) {
	const { 
		leave,
		invite,
		join,
		found
	} = actions;

	const leaveExists = leave !== null;
	const invitesExist = invite.length > 0;
	const joinExists = join !== null;
	const foundExists = found !== null;
	
	const myCooperative = await findCooperativeByMember({
		memberId: characterId,
		trx
	});
	
	const willRemainMember = Boolean(myCooperative && !leaveExists);
	
	// Validate
	if ([willRemainMember, joinExists, foundExists].filter(Boolean).length > 1 ||
		(!willRemainMember && invitesExist))
		throw new BadRequestError(MSG_INVALID_MANAGE_COOPERATIVE);
	
	if (invitesExist) {
		if (invite.length > myCooperative.capacity - 1)
			throw new BadRequestError(MSG_INVALID_INVITE);
	}
	
	if (foundExists) {
		if (found.capacity < COOPERATIVE.MIN_CAPACITY ||
			found.capacity > COOPERATIVE.MAX_CAPACITY)
			throw new BadRequestError(MSG_INVALID_FOUND);
			
		const reservedCooperative = await findCooperative({
			cooperativeId: found.cooperativeId,
			trx
		});
		
		if (!reservedCooperative ||
			reservedCooperative.founderId !== characterId)
			throw new BadRequestError(MSG_INVALID_FOUND);
		
		const cooperativeStateExists = await hasCooperativeState({
			cooperativeId: found.cooperativeId,
			trx
		});
		
		if (cooperativeStateExists)
			throw new BadRequestError(MSG_INVALID_FOUND);
	}
	
	// Delete
	await deleteLeaveAction({
		memberId: characterId,
		trx
	});
	
	await deleteInviteActions({
		inviterId: characterId,
		trx
	});
	
	await deleteJoinAction({
		applicantId: characterId,
		trx
	});
	
	await deleteFoundAction({
		founderId: characterId,
		trx
	});
	
	// Insert
	if (leaveExists) {
		try {
			await insertLeaveAction({
				memberId: characterId,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_LEAVE);
			
			throw err;
		}
	}
	
	if (invitesExist) {
		try {
			await insertInviteActions({
				inviterId: characterId,
				inviteActions: invite,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_INVITE);
			
			throw err;
		}
	}
	
	if (joinExists) {
		try {
			await insertJoinAction({
				applicantId: characterId,
				joinAction: join,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_JOIN);
			
			throw err;
		}
	}
	
	if (foundExists) {
		try {
			await insertFoundAction({
				founderId: characterId,
				foundAction: found,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_FOUND);
			
			throw err;
		}
	}
}

// Process
export async function processActions(trx) {
	//await findCooperativeStateForUpdates(trx); ?
	
	await processLeaveActions(trx);
	await processJoinAndInviteActions(trx);
	await processFoundActions(trx);
}

// Suspend reservations
export async function suspendReservations({ userId,
											worldId }) {
	const character = await findCharacter({
		userId,
		worldId
	});
	
	await updateCooperatives({ 
		founderId: character.id,
		isReclaimable: true
	});
}

// Reserve cooperative name
export async function reserveCooperativeName({ userId,
											   worldId,
											   cooperativeName }) {
	return knex.transaction(async (trx) => {
		await findTurnForUpdate({
			userId,
			worldId,
			trx
		});

		const character = await findCharacter({
			userId,
			worldId,
			trx
		});

		const reclaimedCooperative = await reclaimCooperative({
			worldId,
			cooperativeName,
			trx
		});

		if (reclaimedCooperative)
			return reclaimedCooperative;

		let cooperativeId;
		try {
			[cooperativeId] = await insertCooperative({
				founderId: character.id,
				worldId,
				cooperativeName,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new BusinessError(GAME_ERROR.COOPERATIVE_NAME_TAKEN);

			throw err;
		}

		return {
			id: cooperativeId,
			name: cooperativeName
		};
	});
}

// Cancel cooperative reservation
export async function cancelCooperativeReservation({ userId,
													 worldId,
													 cooperativeId }) {
	return knex.transaction(async (trx) => {
		await findTurnForUpdate({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId,
			trx
		});
		
		await deleteUnreferencedCooperative({
			founderId: character.id,
			cooperativeId,
			trx
		});
		
		await updateCooperative({
			cooperativeId,
			isReclaimable: true,
			trx
		});
	});
}

// Get cooperative
export async function getCooperative({ worldId, 
									   cooperativeName }) {
	const cooperative = await findCooperativeByName({ 
		worldId,
		cooperativeName
	});
	
	if (!cooperative)
		throw new BusinessError(GAME_ERROR.COOPERATIVE_NOT_FOUND);
	
	return cooperative;
}

// Get cooperative
export async function getCharacter({ worldId, 
									 firstName,
									 lastName }) {
	const character = await findCharacterByName({ 
		worldId,
		firstName,
		lastName
	});
	
	if (!character)
		throw new BusinessError(GAME_ERROR.CHARACTER_NOT_FOUND);
	
	return character;
}
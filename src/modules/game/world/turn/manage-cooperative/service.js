// Utils
import knex from '#utils/db.js';
import { BadRequestError } from '#utils/errors.js';

// Game
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';
import { COOPERATIVE } from '#modules/game/rules.js';
import { lockTurn } from '#modules/game/world/turn/repository.js';

// Manage cooperative
import {
	findCharacter,
	findCharacterByName,
	findCooperative,
	findCooperativeByName,
	findCooperativeByMember,
	findCooperativeState,
	hasCooperativeState,
	insertCooperative,
	deleteUnreferencedCooperative,
	hasLeaveAction,
	deleteLeaveAction,
	insertLeaveAction,
	findJoinAction,
	deleteJoinAction,
	insertJoinAction,
	findFoundAction,
	deleteFoundAction,
	insertFoundAction,
	findInviteActions,
	deleteInviteActions,
	insertInviteActions
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_LEAVE	   			 = 'Ongeldige leave';
const MSG_INVALID_JOIN	   			 = 'Ongeldige join';
const MSG_INVALID_FOUND	   			 = 'Ongeldige found';
const MSG_INVALID_INVITE   			 = 'Ongeldige invite';
const MSG_INVALID_MANAGE_COOPERATIVE = 'Ongeldige manage cooperative';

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
            leaveAction: null,
            joinAction: null,
            foundAction: null,
            inviteActions: []
        };
	}
	
	const [
		leaveActionExists,
		joinAction,
		foundAction,
		inviteActions
	] = await Promise.all([
		hasLeaveAction({ memberId: characterId, trx }),
		findJoinAction({ applicantId: characterId, trx }),
		findFoundAction({ founderId: characterId, trx }),
		findInviteActions({ inviterId: characterId, trx })
	]);

	return {
		leaveAction: leaveActionExists ? true : null,
		joinAction: joinAction ?? null,
		foundAction: foundAction ?? null,
		inviteActions
	};
}

// Save
export async function saveActions({ characterId,
									actions,
									trx }) {
	const { 
		leaveAction,
		joinAction,
		foundAction,
		inviteActions
	} = actions;

	const leaveActionExists = leaveAction !== null;
	const joinActionExists = joinAction !== null;
	const foundActionExists = foundAction !== null;
	const inviteActionsExist = inviteActions.length > 0;
	
	const myCooperative = await findCooperativeByMember({
		memberId: characterId,
		trx
	});
	
	const willRemainMember = Boolean(myCooperative && !leaveActionExists);
	
	// Validate
	if ([willRemainMember, joinActionExists, foundActionExists].filter(Boolean).length > 1 ||
		(!willRemainMember && inviteActionsExist))
		throw new BadRequestError(MSG_INVALID_MANAGE_COOPERATIVE);
	
	if (foundActionExists) {
		if (foundAction.capacity < COOPERATIVE.MIN_CAPACITY ||
			foundAction.capacity > COOPERATIVE.MAX_CAPACITY)
			throw new BadRequestError(MSG_INVALID_FOUND);
			
		const reservedCooperative = await findCooperative({
			cooperativeId: foundAction.cooperativeId,
			trx
		});
		
		if (!reservedCooperative ||
			reservedCooperative.founderId !== characterId)
			throw new BadRequestError(MSG_INVALID_FOUND);
		
		const cooperativeStateExists = await hasCooperativeState({
			cooperativeId: foundAction.cooperativeId,
			trx
		});
		
		if (cooperativeStateExists)
			throw new BadRequestError(MSG_INVALID_FOUND);
	}
	
	if (inviteActionsExist) {
		if (inviteActions.length > myCooperative.capacity - 1)
			throw new BadRequestError(MSG_INVALID_INVITE);
	}
	
	// Delete
	await deleteLeaveAction({
		memberId: characterId,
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
	
	await deleteInviteActions({
		inviterId: characterId,
		trx
	});
	
	// Insert
	if (leaveActionExists) {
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
	
	if (joinActionExists) {
		try {
			await insertJoinAction({
				applicantId: characterId,
				joinAction,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_JOIN);
			
			throw err;
		}
	}
	
	if (foundActionExists) {
		try {
			await insertFoundAction({
				founderId: characterId,
				foundAction,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_FOUND);
			
			throw err;
		}
	}
	
	if (inviteActionsExist) {
		try {
			await insertInviteActions({
				inviterId: characterId,
				inviteActions,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2')
				throw new BadRequestError(MSG_INVALID_INVITE);
			
			throw err;
		}
	}
}

// Process
export async function processActions(trx) {
	
}

// Reserve cooperative name
export async function reserveCooperativeName({ userId,
											   worldId,
											   cooperativeName }) {
	return knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId
		});
		
		let cooperativeId;
		try {
			[cooperativeId] = await insertCooperative({
				founderId: character.id,
				worldId,
				cooperativeName
			});
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new GameError(GAME_ERROR.COOPERATIVE_NAME_TAKEN);
			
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
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId
		});
		
		await deleteUnreferencedCooperative({
			founderId: character.id,
			cooperativeId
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
		throw new GameError(GAME_ERROR.COOPERATIVE_NOT_FOUND);
	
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
		throw new GameError(GAME_ERROR.CHARACTER_NOT_FOUND);
	
	return character;
}
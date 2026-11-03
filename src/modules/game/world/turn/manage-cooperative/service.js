import knex from '#utils/db.js';
//-----------------------------------------------------------------------------------------------//
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';
import { COOPERATIVE } from '#modules/game/rules.js';
//-----------------------------------------------------------------------------------------------//
import {
	findCharacter,
	findCharacterByName,
	findCooperative,
	findCooperativeByName,
	findCooperativeByMember,
	findCooperativeState,
	hasCooperativeState,
	insertCooperative,
	deleteUnusedCooperative,
	hasLeaveAction,
	findJoinAction,
	findFoundAction,
	findInviteActions
} from './repository.js';

//===============================================================================================//

const MSG_INVALID_LEAVE	   			 = 'Ongeldige leave';
const MSG_INVALID_JOIN	   			 = 'Ongeldige join';
const MSG_INVALID_FOUND	   			 = 'Ongeldige found';
const MSG_INVALID_INVITE   			 = 'Ongeldige invite';
const MSG_INVALID_MANAGE_COOPERATIVE = 'Ongeldige manage cooperative';

//===============================================================================================//

export const url = {
	key: 'manageCooperative',
	url: '/game/world/turn/manage-cooperative'
}
//-----------------------------------------------------------------------------------------------//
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
		hasLeaveAction({ characterId, trx }),
		findJoinAction({ characterId, trx }),
		findFoundAction({ characterId, trx }),
		findInviteActions({ characterId, trx })
	]);

	return {
		leaveAction: leaveActionExists ? true : null,
		joinAction: joinAction ?? null,
		foundAction: foundAction ?? null,
		inviteActions
	};
}
//-----------------------------------------------------------------------------------------------//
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
		characterId,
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
	
	if (inviteActionsExists) {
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

//-----------------------------------------------------------------------------------------------//
export async function processActions(trx) {
	
}

//===============================================================================================//

export async function reserveCooperativeName({ userId,
											   worldId,
											   cooperativeName }) {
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
}
//-----------------------------------------------------------------------------------------------//
export async function cancelCooperativeName({ userId,
											  worldId,
											  cooperativeId }) {
	const character = await findCharacter({
		userId,
		worldId
	});
	
	await deleteUnusedCooperative({
		founderId: character.id,
		cooperativeId
	});
}
//-----------------------------------------------------------------------------------------------//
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
//-----------------------------------------------------------------------------------------------//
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
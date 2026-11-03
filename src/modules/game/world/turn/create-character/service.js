import knex from '#utils/db.js';
import { BadRequestError } from '#utils/errors.js';
//-----------------------------------------------------------------------------------------------//
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';
//-----------------------------------------------------------------------------------------------//
import {
	lockWorld,
	lockCharacter,
	countCharacters,
	insertCharacter,
	updateCharacter,
	findCreateCharacterAction,
	upsertCreateCharacterAction,
	listCreateCharacterActions,
	deleteCreateCharacterAction,
	insertCharacterState
} from './repository.js';

//===============================================================================================//

const MSG_INVALID_CREATE_CHARACTER = 'Ongeldige create character'

//===============================================================================================//

export const url = {
	key: 'createCharacter',
	url: '/game/world/turn/create-character'
}
//-----------------------------------------------------------------------------------------------//
export async function loadActions({ characterId,
									trx }) {
	const action = (characterId === null)
		? undefined
		: await findCreateCharacterAction({ characterId, trx });
	
	return {
		jobPreferences: [
			{ id: action?.jobPreference1Id ?? null },
			{ id: action?.jobPreference2Id ?? null },
			{ id: action?.jobPreference3Id ?? null }
		],
		recreationPreference: {	id: action?.recreationPreferenceId ?? null }
	};
}
//-----------------------------------------------------------------------------------------------//
export async function saveActions({ characterId, 
									actions,
									trx }) {
	const {
		jobPreferences,
		recreationPreference
	} = actions;

	// Validate, delete and insert
    try {
		await upsertCreateCharacterAction({
			characterId,
			jobPreference1Id: jobPreferences[0].id,
			jobPreference2Id: jobPreferences[1].id,
			jobPreference3Id: jobPreferences[2].id,
			recreationPreferenceId: recreationPreference.id,
			trx
		});
	} catch (err) {
		if (err.code === 'ER_NO_REFERENCED_ROW_2')
			throw new BadRequestError(MSG_INVALID_CREATE_CHARACTER);
		
		throw err;
	}
}
//-----------------------------------------------------------------------------------------------//
export async function processActions(trx) {
	const actions = await listCreateCharacterActions(trx);
	for (const action of actions) {
		const {
			characterId,
			jobPreference1Id,
			jobPreference2Id,
			jobPreference3Id,
			recreationPreferenceId
		} = action;

		await insertCharacterState({
			characterId,
			jobPreference1Id,
			jobPreference2Id,
			jobPreference3Id,
			recreationPreferenceId,
			trx
		});

		await deleteCreateCharacterAction({
			characterId,
			trx
		});
	}
}

//===============================================================================================//

export async function reserveCharacterName({ userId, 
											 worldId, 
											 firstName,
											 lastName }) {
	return knex.transaction(async (trx) => {
		const character = await lockCharacter({ 
			userId, 
			worldId,
			trx 
		});
		
		try {
			if (character) {
				await updateCharacter({ 
					characterId: character.id, 
					firstName, 
					lastName, 
					trx 
				});
				return {
					firstName,
					lastName
				};
			}
			
			const world = await lockWorld({
				worldId,
				trx
			});
			
			const { nCharacters } = await countCharacters({
				worldId,
				trx
			}); // count returns a string --> cast to integer
			
			if (Number(nCharacters) >= world.maxCharacters) 
				throw new GameError(GAME_ERROR.NO_NEW_CHARACTERS);
			
			await insertCharacter({
				userId,
				worldId,
				firstName,
				lastName,
				trx
			});
			
			return { 
				firstName,
				lastName 
			};
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new GameError(GAME_ERROR.CHARACTER_NAME_TAKEN);
			
			throw err;
		}
	});
}
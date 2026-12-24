// Utils
import knex from '#utils/db.js';
import { 
	BadRequestError,
	BusinessError
} from '#utils/errors.js';

// Game
import { GAME_ERROR } from '#modules/game/error.js';
import { findTurnForUpdate } from '#modules/game/world/turn/repository.js';

// Create character
import {
	findWorldForUpdate,
	findCharacter,
	countCharacters,
	insertCharacter,
	updateCharacter,
	insertCharacterState,
	
	listAllCreateCharacterActions,
	truncateCreateCharacterActions,
	findCreateCharacterAction,
	upsertCreateCharacterAction
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_CREATE_CHARACTER = 'Ongeldige create character'

//===============================================================================================//

export const URL = {
	key: 'createCharacter',
	url: '/game/world/turn/create-character'
}

// Load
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

// Save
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

// Process
export async function processActions(trx) {
	const actions = await listAllCreateCharacterActions(trx);
	
	for (const {
			characterId,
			jobPreference1Id,
			jobPreference2Id,
			jobPreference3Id,
			recreationPreferenceId
		} of actions) {

		await insertCharacterState({
			characterId,
			jobPreference1Id,
			jobPreference2Id,
			jobPreference3Id,
			recreationPreferenceId,
			trx
		});
	}
	
	await truncateCreateCharacterActions(trx);
}

// Reserve character name
export async function reserveCharacterName({ userId, 
											 worldId, 
											 firstName,
											 lastName }) {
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
			
			const world = await findWorldForUpdate({
				worldId,
				trx
			});
			
			const { nCharacters } = await countCharacters({
				worldId,
				trx
			}); // count returns a string --> cast to integer
			
			if (Number(nCharacters) >= world.maxCharacters) 
				throw new BusinessError(GAME_ERROR.NO_NEW_CHARACTERS);
			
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
				throw new BusinessError(GAME_ERROR.CHARACTER_NAME_TAKEN);
			
			throw err;
		}
	});
}
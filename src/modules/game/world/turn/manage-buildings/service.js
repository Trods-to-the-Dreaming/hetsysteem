// Utils
import knex from '#utils/db.js';
import { BadRequestError } from '#utils/errors.js';

// Game
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';
import { lockTurn } from '#modules/game/world/turn/repository.js';

// Manage buildings
import {
	findBuildingType,
	findCharacter,
	findCharacterState,
	findBuildingsWithState,
	findBuildingsWithoutState,
	deleteBuilding,
	deleteUnreferencedBuilding,
	insertBuildingState,
	insertConstructionSite,
	listDemolishActions,
	findDemolishActions,
	deleteDemolishActions,
	insertDemolishActions,
	listConstructActions,
	findConstructActions,
	deleteConstructAction,
	deleteConstructActions,
	insertConstructActions
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_DEMOLITION   = 'Dit gebouw kan niet worden gesloopt.';
const MSG_INVALID_CONSTRUCTION = 'Dit gebouw kan niet worden geplaatst.';
const MSG_INVALID_BUILDING	   = 'Dit type gebouw bestaat niet.';
const MSG_NOT_ENOUGH_TILES	   = 'Er zijn onvoldoende vrije landtegels.';

// Process
async function processDemolishActions(trx) {
	const actions = await listDemolishActions(trx);
	for (const action of actions) {
		const { buildingId } = action;
		
		await deleteBuilding({
			buildingId,
			trx
		}); // CASCADE also deletes the action
	}
}

async function processConstructActions(trx) {
	const { constructionSiteId } = await findBuildingType({
		slug: 'construction-site',
		trx
	});
	
	const actions = await listConstructActions(trx);
	for (const action of actions) {
		const {
			buildingId,
			buildingTypeId
		} = action;

		await insertBuildingState({
			buildingId,
			buildingTypeId: constructionSiteId,
			trx
		});

		await insertConstructionSite({
			buildingId,
			targetBuildingTypeId: buildingTypeId,
			bricksNeeded: size,
			trx
		});

		await deleteConstructAction({ 
			buildingId, 
			trx 
		});
	}
}

//===============================================================================================//

export const URL = {
	key: 'manageBuildings',
	url: '/game/world/turn/manage-buildings'
}

// Load
export async function loadActions({ characterId,
									trx = knex }) {
	const demolishActions = await findDemolishActions({
		ownerId: characterId,
		trx
	});
	
	const constructActions = await findConstructActions({
		ownerId: characterId,
		trx
	});

	return {
		demolishActions,
		constructActions
	};
}

// Save
export async function saveActions({ characterId,
									actions,
									trx = knex }) {
	if (!actions)
		return;
	
	const { 
		demolishActions,
		constructActions 
	} = actions;
	
	// Validate
	if (demolishActions.length > 0) {
		const validDemolishActions = await findBuildingsWithState({
			ownerId: characterId,
			buildingIds: demolishActions.map((d) => d.buildingId), 
			trx
		});
		if (validDemolishActions.length !== demolishActions.length)
			throw new BadRequestError(MSG_INVALID_DEMOLITION);
	}
	
	if (constructActions.length > 0) {
		const characterState = await findCharacterState({
			characterId,
			trx
		});

		const validConstructActions = await findBuildingsWithoutState({
			ownerId: characterId,
			buildingIds: constructActions.map((c) => c.buildingId),
			trx
		});
		if (validConstructActions.length !== constructActions.length)
			throw new BadRequestError(MSG_INVALID_CONSTRUCTION);
		
		const totalSize = constructActions.reduce(
			(sum, item) => sum + item.size,
			0
		);
		if (totalSize > characterState.ownedTiles)
			throw new BadRequestError(MSG_NOT_ENOUGH_TILES);	
	}
	
	// Delete
	await deleteDemolishActions({
		ownerId: characterId,
		trx
	});
	
	await deleteConstructActions({
		ownerId: characterId,
		trx
	});
	
	// Insert
	if (demolishActions.length > 0) {
		await insertDemolishActions({
			demolishActions,
			trx
		});
	}
	
	if (constructActions.length > 0) {
		try {
			await insertConstructActions({
				constructActions,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2') {
				throw new BadRequestError(MSG_INVALID_BUILDING);
			}
			
			throw err;
		}
	}
}

// Process
export async function processActions(trx) {
	await processDemolishActions(trx);
	await processConstructActions(trx);
}

// Reserve building name
export async function reserveBuildingName({ userId, 
											worldId, 
											buildingName }) {
	return knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const { id: characterId } = await findCharacter({
			userId,
			worldId,
			trx
		});
		
		let buildingId;
		try {
			[buildingId] = await insertBuilding({
				ownerId: characterId,
				worldId,
				buildingName,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new GameError(GAME_ERROR.BUILDING_NAME_TAKEN);
			
			throw err;
		}
		
		return { 
			buildingId,
			buildingName 
		};
	});
}

// Cancel building reservation
export async function cancelBuildingReservation({ userId, 
												  worldId, 
												  buildingId }) {
	return await knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const { id: characterId } = await findCharacter({
			userId,
			worldId,
			trx
		});
		
		await deleteUnreferencedBuilding({
			buildingId,
			ownerId: characterId,
			trx
		});
	});
}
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
	insertBuilding,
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
const MSG_INVALID_DEMOLISH  = 'Ongeldige demolish';
const MSG_INVALID_CONSTRUCT = 'Ongeldige construct';
const MSG_NOT_ENOUGH_TILES	= 'Onvoldoende vrije landtegels';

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
	const demolish = await findDemolishActions({
		ownerId: characterId,
		trx
	});
	
	const construct = await findConstructActions({
		ownerId: characterId,
		trx
	});

	return {
		demolish,
		construct
	};
}

// Save
export async function saveActions({ characterId,
									actions,
									trx = knex }) {
	if (!actions)
		return;
	
	const { 
		demolish,
		construct 
	} = actions;
	
	// Validate
	if (demolish.length > 0) {
		const validDemolish = await findBuildingsWithState({
			ownerId: characterId,
			buildingIds: demolish.map((d) => d.buildingId), 
			trx
		});
		if (validDemolish.length !== demolish.length)
			throw new BadRequestError(MSG_INVALID_DEMOLISH);
	}
	
	if (construct.length > 0) {
		const characterState = await findCharacterState({
			characterId,
			trx
		});

		const validConstruct = await findBuildingsWithoutState({
			ownerId: characterId,
			buildingIds: construct.map((c) => c.buildingId),
			trx
		});
		if (validConstruct.length !== construct.length)
			throw new BadRequestError(MSG_INVALID_CONSTRUCT);
		
		const totalSize = construct.reduce(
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
	if (demolish.length > 0) {
		await insertDemolishActions({
			demolishActions: demolish,
			trx
		});
	}
	
	if (construct.length > 0) {
		try {
			await insertConstructActions({
				constructActions: construct,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_NO_REFERENCED_ROW_2') {
				throw new BadRequestError(MSG_INVALID_CONSTRUCT);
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
			id: buildingId,
			name: buildingName 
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
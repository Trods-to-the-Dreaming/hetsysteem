// Utils
import knex from '#utils/db.js';
import { 
	BadRequestError,
	BusinessError
} from '#utils/errors.js';

// Game
import { GAME_ERROR } from '#modules/game/error.js';
import { findTurnForUpdate } from '#modules/game/world/turn/repository.js';

// Manage buildings
import {
	findBuildingType,
	findCharacter,
	findCharacterState,
	listBuildingsWithState,
	listBuildingsWithoutState,
	findBuildingByName,
	insertBuilding,
	updateBuilding,
	updateBuildings,
	deleteBuilding,
	deleteUnreferencedBuilding,
	insertBuildingState,
	insertConstructionSite,
	
	listAllDemolishActions,
	truncateDemolishActions,
	listDemolishActions,
	insertDemolishActions,
	deleteDemolishActions,
	
	listAllConstructActions,
	truncateConstructActions,
	listConstructActions,
	insertConstructActions,
	deleteConstructAction,
	deleteConstructActions
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_DEMOLISH  = 'Ongeldige demolish';
const MSG_INVALID_CONSTRUCT = 'Ongeldige construct';
const MSG_NOT_ENOUGH_TILES	= 'Onvoldoende vrije landtegels';

// Reserve building name
async function reclaimBuilding({ worldId,
								 buildingName,
								 trx }) {
	const building = await findBuildingByName({
		worldId,
		cooperativeName,
		trx
	});

	if (!building?.is_reclaimable)
		return null;

	await updateBuilding({
		buildingId: building.id,
		isReclaimable: false,
		trx
	});

	return {
		id: building.id,
		name: building.name
	};
}

// Process
async function processDemolishActions(trx) {
	const actions = await listAllDemolishActions(trx);
	
	for (const { buildingId } of actions) {
		await deleteBuilding({
			buildingId,
			trx
		});
	}
	
	await truncateDemolishActions(trx);
}

async function processConstructActions(trx) {
	const { constructionSiteTypeId } = await findBuildingType({
		slug: 'construction-site',
		trx
	});
	
	const actions = await listAllConstructActions(trx);
	
	for (const {
			buildingId,
			buildingTypeId
		} of actions) {
		await insertBuildingState({
			buildingId,
			buildingTypeId: constructionSiteTypeId,
			trx
		});

		await insertConstructionSite({
			buildingId,
			targetBuildingTypeId: buildingTypeId,
			bricksNeeded: size,
			trx
		});
	}
	
	await truncateConstructActions(trx);
}

//===============================================================================================//

export const URL = {
	key: 'manageBuildings',
	url: '/game/world/turn/manage-buildings'
}

// Load
export async function loadActions({ characterId,
									trx = knex }) {
	const demolish = await listDemolishActions({
		ownerId: characterId,
		trx
	});
	
	const construct = await listConstructActions({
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
		const validDemolish = await listBuildingsWithState({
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

		const validConstruct = await listBuildingsWithoutState({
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
		
		const reclaimedBuilding = await reclaimBuilding({
			worldId,
			buildingName,
			trx
		});

		if (reclaimedBuilding)
			return reclaimedBuilding;
		
		let buildingId;
		try {
			[buildingId] = await insertBuilding({
				ownerId: character.id,
				worldId,
				buildingName,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new BusinessError(GAME_ERROR.BUILDING_NAME_TAKEN);
			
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
		await findTurnForUpdate({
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
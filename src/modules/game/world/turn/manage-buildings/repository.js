// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Building types
export function findBuildingType({ slug,
								   trx = knex }) {
	return trx('building_types')
		.select({ id: 'id' })
		.where({ slug })
		.first();
}

// Characters
export function findCharacter({ userId,
								worldId,
								trx = knex }) {
	return trx('characters')
		.select({ 
			id: 'id',
			firstName: 'first_name',
			lastName: 'last_name'
		})
		.where({
			user_id: userId,
			world_id: worldId
		})
		.first();
}

// Character states
export function findCharacterState({ characterId,
									 trx = knex }) {
	return trx('character_states')
		.select({ tiles: 'tiles' })
		.where({ character_id: characterId })
		.first();
}

// Buildings
export function listBuildingsWithState({ ownerId,
										 buildingIds,
										 trx = knex }) {
	return trx('buildings as b')
		.select(1)
		.innerJoin('building_states as bs', 'bs.building_id', 'b.id')
		.where({ 'b.owner_id': ownerId })
		.whereIn('b.id', buildingIds);
}

export function listBuildingsWithoutState({ ownerId,
											buildingIds,
											trx = knex }) {
	return trx('buildings as b')
		.select(1)
		.leftJoin('building_states as bs', 'bs.building_id', 'b.id')
		.where({ 'b.owner_id': ownerId })
		.whereIn('b.id', buildingIds)
		.whereNull('bs.building_id');
}

export function findBuildingByName({ worldId,
									 buildingName,
									 trx = knex }) {
	return trx('buildings')
		.select({ 
			id: 'id',
			name: 'name'
		})
		.where({ world_id: worldId })
		.whereRaw('LOWER(name) = LOWER(?)', [buildingName])
		.first();
}

export function insertBuilding({ ownerId,
								 worldId,
								 buildingName,
								 trx = knex }) {
	return trx('buildings')
		.insert({
			owner_id: ownerId,
			world_id: worldId,
			name: buildingName
		});
}

export function updateBuilding({ buildingId, 
								 isReclaimable,
								 trx = knex }) {
	return trx('buildings')
		.where({ building_id: buildingId })
		.update({ is_reclaimable: isReclaimable });
}

export function updateBuildings({ ownerId, 
								  isReclaimable,
								  trx = knex }) {
	return trx('buildings')
		.whereIn('id', 
			trx('construct_actions')
				.select('building_id')
				.where({ owner_id: ownerId })
		)
		.update({ is_reclaimable: isReclaimable });
}

export function deleteBuilding({ buildingId, 
							     trx = knex }) {
	return trx('buildings')
		.where({ id: buildingId })
		.del();
}

export function deleteUnreferencedBuilding({ buildingId,
											 ownerId,
											 trx = knex }) {
	return trx('buildings')
		.where({ 
			id: buildingId,
			owner_id: ownerId
		})
		.whereNotIn('id', 
			trx('building_states')
				.select('building_id')
		)
		.whereNotIn('id', 
			trx('construct_actions')
				.select('building_id')
		)
		.del();
}

// Building states
export function insertBuildingState({ buildingId,
									  buildingTypeId,
									  trx = knex }) {
	return trx('building_states')
		.insert({
			building_id: buildingId,
			building_type_id: buildingTypeId
		});
}

// Construction sites
export function insertConstructionSite({ buildingId, 
										 targetBuildingTypeId,
										 bricksNeeded,
										 trx = knex }) {
	return trx('construction_sites')
		.insert({
			building_id: buildingId,
			target_building_type_id: targetBuildingTypeId,
			bricks_needed: bricksNeeded
		});
}

// Demolish actions
export function listAllDemolishActions(trx = knex) {
	return trx('demolish_actions')
		.select({ buildingId: 'building_id' });
}

export function truncateDemolishActions(trx = knex) {
	return trx('demolish_actions').truncate();
}

export function listDemolishActions({ ownerId, 
									  trx = knex }) {
	return trx('demolish_actions as da')
		.select({ buildingId: 'da.building_id' })
		.innerJoin('buildings as b', 'da.building_id', 'b.id')
		.where({ 'b.owner_id': ownerId });
}

export function insertDemolishActions({ demolishActions, 
										trx = knex }) {
    return trx('demolish_actions')
		.insert(
			demolishActions.map((a) => ({
				building_id: a.buildingId
			}))
		);
}

export function deleteDemolishActions({ ownerId,
									    trx = knex }) {
	return trx('demolish_actions')
		.whereIn('building_id',
            trx('buildings')
				.select('id')
                .where('owner_id', ownerId)
		)
		.del();
}

// Construct actions
export function listAllConstructActions(trx = knex) {
	return trx('construct_actions')
		.select({
			buildingId: 'building_id',
			buildingTypeId: 'building_type_id'
		});
}

export function truncateConstructActions(trx = knex) {
	return trx('construct_actions').truncate();
}

export function listConstructActions({ ownerId, 
									   trx = knex }) {
	return trx('construct_actions as ca')
		.select({ 
			buildingId: 'ca.building_id',
			buildingTypeId: 'ca.building_type_id'
		})
		.innerJoin('buildings as b', 'ca.building_id', 'b.id')
		.where({ 'b.owner_id': ownerId });
}

export function insertConstructActions({ constructActions, 
										 trx = knex }) {
    return trx('construct_actions').insert(
        constructActions.map((a) => ({
            building_id: a.buildingId,
            building_type_id: a.buildingTypeId
        }))
    );
}

export function deleteConstructAction({ buildingId,
									    trx = knex }) {
	return trx('construct_actions')
		.where({ building_id: buildingId })
		.del();
}

export function deleteConstructActions({ ownerId,
									     trx = knex }) {
	return trx('construct_actions')
		.whereIn('building_id', 
            trx('buildings')
				.select('id')
                .where('owner_id', ownerId)
        )
		.del();
}
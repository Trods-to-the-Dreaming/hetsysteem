import knex from '#utils/db.js';

//===============================================================================================//

export function listProductTypes(trx = knex) {
	return trx('product_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}
//-----------------------------------------------------------------------------------------------//
export function listRecreationTypes(trx = knex) {
	return trx('recreation_types as r')
		.select({
			id: 'r.product_type_id',
			name: 'p.name'
		})
		.innerJoin('product_types as p', 'r.product_type_id', 'p.id')
		.orderBy('id');
};
//-----------------------------------------------------------------------------------------------//
export function listBuildingTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			slug: 'slug',
			name: 'name',
			isConstructible: 'is_constructible'
		})
		.orderBy('id');
}
//-----------------------------------------------------------------------------------------------//
export function listJobTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}
//-----------------------------------------------------------------------------------------------//
export function findTurn({ userId, 
						   worldId, 
						   trx = knex }) {
	return trx('turns')
		.select({ isSaved: 'is_saved' })
		.where({ 
			user_id: userId,
			world_id: worldId
		})
		.first();
};
//-----------------------------------------------------------------------------------------------//
export function updateTurn({ userId, 
						     worldId, 
						     trx = knex }) {
	return trx('turns')
		.where({
			user_id: userId,
			world_id: worldId
		})
		.update({ is_saved: true });
};
//-----------------------------------------------------------------------------------------------//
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
};
//-----------------------------------------------------------------------------------------------//
export function findCharacterState({ characterId,
									 trx = knex }) {
	return trx('character_states')
		.select({
			hoursAvailable: 'hours_available',
			tiles: 'tiles'
		})
		.where({ 'character_id': characterId })
		.first();
}
//-----------------------------------------------------------------------------------------------//
export function findProducts({ characterId,
							   trx = knex }) {
	return trx('products')
		.select({
			productTypeId: 'product_type_id',
			quantity: 'quantity'
		})
		.where({ 'owner_id': characterId })
		.orderBy('product_type_id');
}
//-----------------------------------------------------------------------------------------------//
export function findBuildings({ characterId,
								trx = knex }) {
	return trx('building_states as bs')
		.select({
			buildingId: 'b.id',
			name: 'b.name',
			buildingTypeId: 'bs.building_type_id',
			size: 'bs.size'
		})
		.innerJoin('buildings as b', 'bs.building_id', 'b.id')
		.where({ 'b.owner_id': characterId })
		.orderBy('bs.building_type_id');
}
//-----------------------------------------------------------------------------------------------//
export function findReservedBuildings({ characterId,
										trx = knex }) {
	return trx('buildings as b')
		.select({
			bBuildingId: 'b.id',
			name: 'b.name'
		})
		.whereNotIn('b.id', function() {
			this.select('building_id')
				.from('building_states');
		})
		.where({ 'b.owner_id': characterId })
		.orderBy('b.name');
}
//-----------------------------------------------------------------------------------------------//
export function findConstructionSites({ characterId,
										trx = knex }) {
	return trx('construction_sites as cs')
		.select({
			buildingId: 'cs.building_id',
			targetBuildingTypeId: 'cs.target_building_type_id',
			bricksUsed: 'cs.bricks_used',
			bricksNeeded: 'cs.bricks_needed'
		})
		.innerJoin('buildings as b', 'cs.building_id', 'b.id')
		.where({ 'b.owner_id': characterId })
		.orderBy('cs.target_building_type_id');
}
//-----------------------------------------------------------------------------------------------//
export function findEmployeeContracts({ characterId,
										trx = knex }) {
	return trx('employment_contracts as ec')
		.select({
			id: 'ec.id',
			buildingName: 'cb.name',
			workingHours: 'ec.working_hours',
			hourlyWage: 'ec.hourly_wage',
			employerFirstName: 'c.first_name',
			employerLastName: 'c.last_name'
		})
		.innerJoin('character_buildings as cb', 'ec.workplace_id', 'cb.id')
		.innerJoin('characters as c', 'cb.character_id', 'c.id')
		.where({ 'ec.employee_id': characterId });
}
//-----------------------------------------------------------------------------------------------//
export function findEmployerContracts({ characterId, 
										trx = knex }) {
	return trx('employment_contracts as ec')
		.select({
			id: 'ec.id',
			buildingName: 'b.name',
			workingHours: 'ec.working_hours',
			hourlyWage: 'ec.hourly_wage',
			employeeFirstName: 'c.first_name',
			employeeLastName: 'c.last_name'
		})
		.innerJoin('buildings as b', 'ec.workplace_id', 'b.id')
		.innerJoin('characters as c', 'ec.employee_id', 'c.id')
		.where({ 'b.owner_id': characterId })
}
//-----------------------------------------------------------------------------------------------//
export function findSelfEmploymentContracts({ characterId, 
											  trx = knex }) {
	return trx('self_employment_contracts as sec')
		.select({
			id: 'sec.id',
			buildingName: 'b.name',
			workingHours: 'sec.working_hours'
		})
		.innerJoin('buildings as b', 'sec.workplace_id', 'b.id')
		.where({ 'b.owner_id': characterId })
}
//-----------------------------------------------------------------------------------------------//
export function findTenantAgreements({ characterId, 
									   trx = knex }) {
	return trx('rental_agreements as ra')
		.select({
			id: 'ra.id',
			residenceName: 'b.name',
			dailyRent: 'ra.daily_rent',
			landlordFirstName: 'c.first_name',
			landlordLastName: 'c.last_name'
		})
		.innerJoin('buildings as b', 'ra.residence_id', 'b.id')
		.innerJoin('characters as c', 'b.owner_id', 'c.id')
		.where({ 'ra.tenant_id': characterId });
}
//-----------------------------------------------------------------------------------------------//
export function findLandlordAgreements({ characterId, 
										 trx = knex }) {
	return trx('rental_agreements as ra')
		.select({
			id: 'ra.id',
			residenceName: 'b.name',
			dailyRent: 'ra.daily_rent',
			tenantFirstName: 'c.first_name',
			tenantLastName: 'c.last_name'
		})
		.innerJoin('buildings as b', 'ra.residence_id', 'b.id')
		.innerJoin('characters as c', 'ra.tenant_id', 'c.id')
		.where({ 'b.owner_id': characterId })
}
//-----------------------------------------------------------------------------------------------//
export function findCooperative({ characterId, 
								  trx = knex }) {
	return trx('memberships as m')
		.select({
			id: 'c.id',
			name: 'c.name',
			capacity: 'cs.capacity'
		})
		/*.select(
			trx.raw(`
				cs.capacity - (
					SELECT COUNT(*)
					FROM memberships AS m2
					WHERE m2.cooperative_id = c.id
				) AS ??`,
				['freeSlots']
			)
		)*/
		.innerJoin('cooperatives as c', 'm.cooperative_id', 'c.id')
		.innerJoin('cooperative_states as cs', 'cs.cooperative_id', 'c.id')
		.where({ 'm.member_id': characterId })
		.first();
}
//-----------------------------------------------------------------------------------------------//
export function insertBuilding({ characterId, 
								 worldId, 
								 buildingName, 
								 trx = knex }) {
	return trx('buildings')
		.insert({ 
			owner_id: characterId, 
			world_id: worldId, 
			name: buildingName
		});
}
//-----------------------------------------------------------------------------------------------//
export function deleteUnusedBuilding({ buildingId,
									   characterId,
									   trx = knex }) {
	return trx('buildings')
		.where({ 
			id: buildingId,
			owner_id: characterId
		})
		.whereNotIn('id', function () {
			this.select('building_id')
				.from('building_states');
		})
		.whereNotIn('id', function () {
			this.select('building_id')
				.from('construct_actions');
		})
		.del();
}
//-----------------------------------------------------------------------------------------------//
export function deleteAllUnusedBuildings({ characterId,
										   trx = knex }) {
	return trx('buildings')
		.where({ owner_id: characterId })
		.whereNotIn('id', function () {
			this.select('building_id')
				.from('building_states');
		})
		.whereNotIn('id', function () {
			this.select('building_id')
				.from('construct_actions');
		})
		.del();
}
//-----------------------------------------------------------------------------------------------//
export function deleteUnusedCooperative({ characterId,
										  trx = knex }) {
	return trx('cooperatives')
		.where({ founder_id: characterId })
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('memberships');
		})
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('found_actions');
		})
		.del();
}
//-----------------------------------------------------------------------------------------------//
export function startProcessActions(trx = knex) {
	return trx('cron_process_actions')
		.insert({ status: 'running' });
}
//-----------------------------------------------------------------------------------------------//
export async function finishProcessActions({ runId, 
											 status, 
											 errorMessage = null, 
											 trx = knex }) {
	await trx('cron_process_actions')
		.where({ id: runId })
		.update({
			status,
			error_message: errorMessage,
			finished_at: knex.fn.now()
		});
}
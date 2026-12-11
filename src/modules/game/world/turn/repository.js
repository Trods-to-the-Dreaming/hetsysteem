// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Product types
export function listProductTypes(trx = knex) {
	return trx('product_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}

// Recreation types
export function listRecreationTypes(trx = knex) {
	return trx('recreation_types as r')
		.select({
			id: 'r.product_type_id',
			name: 'p.name'
		})
		.innerJoin('product_types as p', 'r.product_type_id', 'p.id')
		.orderBy('id');
};

// Building types
export function listConstructibleBuildingTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			slug: 'slug',
			name: 'name'
		})
		.where('is_constructible', true)
		.orderBy('id');
}

// Job types
export function listJobTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}

// Turns
export function lockTurn({ userId,
						   worldId,
						   trx = knex }) {
	return trx('turns')
		.where({
			user_id: userId,
			world_id: worldId
		})
		.forUpdate()
		.first();
}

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
};

// Character states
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

// Products
export function findProducts({ characterId,
							   trx = knex }) {
	return trx('products')
		.select({
			typeId: 'product_type_id',
			quantity: 'quantity'
		})
		.where({ 'owner_id': characterId })
		.orderBy('typeId');
}

// Buildings
export function findBuildings({ characterId, trx = knex }) {
	return trx('buildings as b')
		.select({
			id: 'b.id',
			name: 'b.name',
			buildingTypeId: trx.raw(
				'COALESCE(bs.building_type_id, construction_site.id)'
			),
			buildingTypeName: trx.raw(
				'COALESCE(bt.name, construction_site.name)'
			),
			targetBuildingTypeId: trx.raw(
				'COALESCE(cs.target_building_type_id, ca.building_type_id)'
			),
			targetBuildingTypeName: trx.raw(
				`COALESCE(
					construction_site_target_bt.name,
					construct_action_target_bt.name
				)`
			),
			bricksUsed: trx.raw('COALESCE(cs.bricks_used, 0)'),
			bricksNeeded: trx.raw(
				`COALESCE(
					cs.bricks_needed,
					construct_action_target_bt.bricks_needed
				)`
			)
		})
		.leftJoin('building_states as bs', 'b.id', 'bs.building_id')
		.leftJoin('construction_sites as cs', 'b.id', 'cs.building_id')
		.leftJoin('construct_actions as ca', 'b.id', 'ca.building_id')
		.leftJoin('building_types as bt', 'bs.building_type_id', 'bt.id')
		.leftJoin('building_types as construction_site', function() {
			this.on('construction_site.slug', '=', trx.raw('?', ['construction-site']));
		})
		.leftJoin(
			'building_types as construction_site_target_bt',
			'cs.target_building_type_id',
			'construction_site_target_bt.id'
		)
		.leftJoin(
			'building_types as construct_action_target_bt',
			'ca.building_type_id',
			'construct_action_target_bt.id'
		)
		.where({ 'b.owner_id': characterId })
		.orderBy('buildingTypeId');
}

export function deleteUnreferencedBuildings({ ownerId,
											  trx = knex }) {
	return trx('buildings')
		.where({ owner_id: ownerId })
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

// Employment contracts
export function findEmployeeContracts({ characterId,
										trx = knex }) {
	return trx('employment_contracts as ec')
		.select({
			id: 'ec.id',
			buildingName: 'b.name',
			workingHours: 'ec.working_hours',
			hourlyWage: 'ec.hourly_wage',
			employerFirstName: 'c.first_name',
			employerLastName: 'c.last_name'
		})
		.innerJoin('buildings as b', 'ec.workplace_id', 'b.id')
		.innerJoin('characters as c', 'b.owner_id', 'c.id')
		.where({ 'ec.employee_id': characterId });
}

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

// Rental agreements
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

// Cooperatives
export function findCooperative({ characterId, 
								  trx = knex }) {
	return trx('memberships as m')
		.select({
			id: 'c.id',
			name: 'c.name',
			capacity: 'cs.capacity'
		})
		.innerJoin('cooperatives as c', 'm.cooperative_id', 'c.id')
		.innerJoin('cooperative_states as cs', 'cs.cooperative_id', 'c.id')
		.where({ 'm.member_id': characterId })
		.first();
}

export function deleteUnreferencedCooperatives({ founderId, 
												 trx = knex }) {
	return trx('cooperatives')
		.where({ founder_id: founderId })
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('cooperative_states');
		})
		.whereNotIn('id', function () {
			this.select('cooperative_id')
				.from('found_actions');
		})
		.del();
}

export function startProcessActions(trx = knex) {
	return trx('cron_process_actions')
		.insert({ status: 'running' });
}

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
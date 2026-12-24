// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Product types
export function listAllProductTypes(trx = knex) {
	return trx('product_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}

// Recreation types
export function listAllRecreationTypes(trx = knex) {
	return trx('recreation_types as r')
		.select({
			id: 'r.product_type_id',
			name: 'p.name'
		})
		.innerJoin('product_types as p', 'r.product_type_id', 'p.id')
		.orderBy('id');
};

// Building types
export function listAllConstructibleBuildingTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.where({ is_constructible: true })
		.orderBy('id');
}

export function findConstructionSiteType(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.where({ slug: 'construction-site' })
		.first();
}

// Job types
export function listAllJobTypes(trx = knex) {
	return trx('building_types')
		.select({
			id: 'id',
			name: 'name'
		})
		.orderBy('id');
}

// Turns
export function findTurnForUpdate({ userId,
								    worldId,
								    trx = knex }) {
	return trx('turns')
		.select({ isSaved: 'is_saved' })
		.where({
			user_id: userId,
			world_id: worldId
		})
		.forUpdate()
		.first();
}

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
		.where({ character_id: characterId })
		.first();
}

// Products
export function listProducts({ characterId,
							   trx = knex }) {
	return trx('products')
		.select({
			typeId: 'product_type_id',
			quantity: 'quantity'
		})
		.where({ owner_id: characterId })
		.orderBy('typeId');
}

// Buildings
export function listCurrentBuildings({ characterId, 
									   trx = knex }) {
    return trx('buildings as b')
        .select({
            id: 'b.id',
            name: 'b.name',
            typeId: 'current_bt.id',
            typeName: 'current_bt.name',
            targetTypeId: 'target_bt.id',
            targetTypeName: 'target_bt.name',
            bricksUsed: trx.raw('COALESCE(??, 0)', ['cs.bricks_used']),
            bricksNeeded: trx.raw('COALESCE(??, ??)', [
				'cs.bricks_needed', 
				'target_bt.bricks_needed'
			])
        })
        .leftJoin('building_states as bs', 'b.id', 'bs.building_id')
        .leftJoin('construction_sites as cs', 'b.id', 'cs.building_id')
        .leftJoin('building_types as construction_site_type', function() {
            this.on(
                'construction_site_type.slug',
                '=',
                trx.raw('?', ['construction-site'])
            );
        })
        .leftJoin('building_types as current_bt', function() {
            this.on(
                'current_bt.id',
                '=',
                trx.raw('COALESCE(??, ??)', [
                    'bs.building_type_id',
                    'construction_site_type.id'
                ])
            );
        })
		.leftJoin(
			'building_types as target_bt', 
			'target_bt.id', 
			'cs.target_building_type_id'
		)
        .where({ 'b.owner_id': characterId })
        .orderBy('typeId');
}

HIER BEZIG
export function listConstructBuildings({ characterId, 
										 trx = knex }) {
    return trx('construct_actions as ca')
        .select({
            id: 'b.id',
            name: 'b.name',
            typeId: 'construction_site_type.id',
            typeName: 'construction_site_type.name',
            targetTypeId: 'target_bt.id',
            targetTypeName: 'target_bt.name',
            bricksUsed: 0,
            bricksNeeded: 'target_bt.bricks_needed'
        })
        .innerJoin('buildings as b', 'b.id', 'ca.building_id')
        .innerJoin('building_types as construction_site_type', function() {
            this.on(
                'construction_site_type.slug',
                '=',
                trx.raw('?', ['construction-site'])
            );
        })
        .innerJoin(
			'building_types as target_bt', 
			'target_bt.id',
            'ca.building_type_id'
		)
        .where({ 'b.owner_id': characterId })
        .orderBy('typeId');
}









export function deleteUnreferencedBuildings({ ownerId,
											  trx = knex }) {
	return trx('buildings')
		.where({ owner_id: ownerId })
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

// Employment contracts
export function listEmployeeContracts({ characterId,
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

export function listEmployerContracts({ characterId, 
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

export function listSelfEmploymentContracts({ characterId, 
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
export function listTenantAgreements({ characterId, 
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

export function listLandlordAgreements({ characterId, 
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
		.whereNotIn('id', 
			trx('cooperative_states')
				.select('cooperative_id')
		)
		.whereNotIn('id', 
			trx('found_actions')
				.select('cooperative_id')
		)
		.del();
}

// Cron runs
export function insertCronRun(trx = knex) {
	return trx('cron_runs')
		.insert({ status: 'running' });
}

export async function updateCronRun({ cronRunId, 
									  status, 
									  errorMessage = null, 
									  trx = knex }) {
	await trx('cron_runs')
		.where({ id: cronRunId })
		.update({
			status,
			error_message: errorMessage,
			finished_at: knex.fn.now()
		});
}
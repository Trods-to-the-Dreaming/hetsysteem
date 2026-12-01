// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Character states
export function findCharacterState({ userId,
									 worldId,
									 trx = knex }) {
	return trx('character_states as cs')
		.select({
			firstName: 'c.first_name',
			lastName: 'c.last_name',
			jobPreference1: 'bt1.job',
			jobPreference2: 'bt2.job',
			jobPreference3: 'bt3.job',
			recreationPreference: 'pt.name',
			birthTurn: 'cs.birth_turn',
			health: 'cs.health',
			lifeExpectancy: 'cs.life_expectancy',
			happiness: 'cs.happiness',
			education: 'cs.education',
			balance: 'cs.balance',
			tiles: 'cs.tiles'
		})
		.innerJoin('characters as c', 'cs.character_id', 'c.id')
		.innerJoin('building_types as bt1', 'cs.job_preference_1_id', 'bt1.id')
		.innerJoin('building_types as bt2', 'cs.job_preference_2_id', 'bt2.id')
		.innerJoin('building_types as bt3', 'cs.job_preference_3_id', 'bt3.id')
		.innerJoin('recreation_types as rt', 'cs.recreation_preference_id', 'rt.product_type_id')
		.innerJoin('product_types as pt', 'rt.product_type_id', 'pt.id')
		.where({ 
			'c.user_id': userId,
			'c.world_id': worldId
		})
		.first();
};

// Worlds
export function findWorld({ worldId,
							trx = knex }) {
	return trx('worlds')
		.select({ currentTurn: 'current_turn' })
		.where({ id: worldId })
		.first();
};
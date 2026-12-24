// Utils
import knex from '#utils/db.js';

//===============================================================================================//

// Worlds
export function listAllWorlds(trx = knex) {
	return trx('worlds')
		.select({
			id: 'id',
			slug: 'slug',
			name: 'name'
		})
		.orderBy('id');
}

export function findWorld({ worldId, 
							trx = knex }) {
	return trx('worlds')
		.select({
			id: 'id',
			slug: 'slug',
			name: 'name'
		})
		.where({ id: worldId })
		.first();
};
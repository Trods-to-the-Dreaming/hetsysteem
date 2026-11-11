// Utils
import knex from '#utils/db.js';

//===============================================================================================//

export const URL = {
	key: 'trade',
	url: '/game/world/turn/trade'
}

// Load
export async function loadActions({ characterId,
									trx = knex }) {
	
}

// Save
export async function saveActions({ characterId,
									actions,
									trx = knex }) {
	if (!actions)
		return;
	
	
}

// Process
export async function processActions(trx) {
	
}
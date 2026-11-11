// Utils
import knex from '#utils/db.js';

//===============================================================================================//

export const URL = {
	key: 'consume',
	url: '/game/world/turn/consume'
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
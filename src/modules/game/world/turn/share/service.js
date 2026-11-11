// Utils
import knex from '#utils/db.js';

//===============================================================================================//

export const URL = {
	key: 'share',
	url: '/game/world/turn/share'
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
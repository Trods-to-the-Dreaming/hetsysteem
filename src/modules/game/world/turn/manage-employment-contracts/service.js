// Utils
import knex from '#utils/db.js';

//===============================================================================================//

export const URL = {
	key: 'manageEmploymentContracts',
	url: '/game/world/turn/manage-employment-contracts'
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
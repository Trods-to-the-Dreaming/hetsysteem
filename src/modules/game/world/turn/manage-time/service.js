// Utils
import knex from '#utils/db.js';

//===============================================================================================//

export const URL = {
	key: 'manageTime',
	url: '/game/world/turn/manage-time'
}

// Load
export async function loadManageTime({ characterId,
									   trx = knex }) {
	
}

// Save
export async function saveManageTime({ characterId,
									   manageTime,
									   trx = knex }) {
	if (!manageTime)
		return;
	
	
}

// Process
export async function processManageTime(trx) {
	
}
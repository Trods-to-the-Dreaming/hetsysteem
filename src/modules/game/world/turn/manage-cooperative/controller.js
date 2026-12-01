// Game
import { GameError } from '#modules/game/error.js';

// Manage cooperative
import { 
	reserveCooperativeName,
	cancelCooperativeReservation,
	getCooperative,
	getCharacter
} from './service.js';

//===============================================================================================//

// Manage cooperative
export function showManageCooperative(req, res) {
	return res.render('game/world/turn/manage-cooperative');
}

// Reserve cooperative name
export async function handleReserveCooperativeName(req, res) {
	const { user, world } = req.session;
	const { cooperativeName } = req.validatedData;

	try {
		const cooperative = await reserveCooperativeName({ 
			userId: user.id, 
			worldId: world.id, 
			cooperativeName
		});
		
		return res.json({ cooperative });
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
}

// Cancel cooperative reservation
export async function handleCancelCooperativeReservation(req, res) {
	const { user, world } = req.session;
	const { cooperativeId } = req.validatedData;
	
	await cancelCooperativeReservation({ 
		userId: user.id, 
		worldId: world.id, 
		cooperativeId
	});
	
	return res.json({ success: true });
}

// Get cooperative
export async function handleGetCooperative(req, res) {
	const { world } = req.session;
	const { cooperativeName } = req.validatedData;

	try {
		const cooperative = await getCooperative({ 
			worldId: world.id, 
			cooperativeName
		});
		
		return res.json({ cooperative });
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
}

// Get character
export async function handleGetCharacter(req, res) {
	const { world } = req.session;
	const { firstName, lastName } = req.validatedData;

	try {
		const character = await getCharacter({ 
			worldId: world.id, 
			firstName,
			lastName
		});
		
		return res.json({ character });
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
}
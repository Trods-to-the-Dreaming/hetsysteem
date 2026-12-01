// Game
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';

// Manage buildings
import { 
	reserveBuildingName,
	cancelBuildingReservation
} from './service.js';

//===============================================================================================//

// Manage buildings
export function showManageBuildings(req, res) {
	return res.render('game/world/turn/manage-buildings');
}

// Reserve building name
export async function handleReserveBuildingName(req, res) {
	const { user, world } = req.session;
	const { buildingName } = req.validatedData;

	try {
		const building = await reserveBuildingName({ 
			userId: user.id, 
			worldId: world.id, 
			buildingName 
		});
		
		return res.json({ building });
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
}

// Cancel building reservation
export async function handleCancelBuildingReservation(req, res) {
	const { user, world } = req.session;
	const { buildingId } = req.validatedData;
	
	await cancelBuildingReservation({ 
		userId: user.id, 
		worldId: world.id, 
		buildingId
	});
	
	return res.json({ success: true });
}
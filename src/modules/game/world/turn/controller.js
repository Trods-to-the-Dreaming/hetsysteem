// Turn
import { 
	loadTurn,
	saveTurn,
	cancelTurn,
	processTurn 
} from './service.js';

//===============================================================================================//

// Load turn
export async function handleLoadTurn(req, res) {
	const { user, world } = req.session;

	const turn = await loadTurn({ 
		userId: user.id, 
		worldId: world.id
	});
	
	return res.json({ turn });
};

// Save turn
export async function handleSaveTurn(req, res) {
	const { user, world } = req.session;
	const { phaseActions } = req.validatedData;
	
	await saveTurn({ 
		userId: user.id, 
		worldId: world.id,
		phaseActions
	});
	
	return res.sendStatus(204);
};

// Cancel turn
export async function handleCancelTurn(req, res) {
	const { user, world } = req.session;
	
	await cancelTurn({ 
		userId: user.id, 
		worldId: world.id
	});
	
	return res.sendStatus(204);
};

// Process turn
export async function triggerProcessTurn(req, res) {
	await processTurn();
	
	return res.sendStatus(204);
};
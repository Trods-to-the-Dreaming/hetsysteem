// Game
import { GameError } from '#modules/game/error.js';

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

	try {
		const turn = await loadTurn({ 
			userId: user.id, 
			worldId: world.id
		});
		
		return res.json({ turn });
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
};

// Save turn
export async function handleSaveTurn(req, res) {
	const { user, world } = req.session;
	const { phaseActions } = req.validatedData;
	
	try {
		await saveTurn({ 
			userId: user.id, 
			worldId: world.id,
			phaseActions
		});
		
		return res.sendStatus(204);
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
};

// Cancel turn
export async function handleCancelTurn(req, res) {
	const { user, world } = req.session;
	const { fromPhaseIndex } = req.validatedData;
	
	try {
		await cancelTurn({ 
			userId: user.id, 
			worldId: world.id,
			fromPhaseIndex
		});
		
		return res.sendStatus(204);
	} catch (err) {
		if (err instanceof GameError) {
			return res.status(err.status).json({
				error: err.message
			});
		}

		throw err;
	}
};

// Process turn
export async function triggerProcessTurn(req, res) {
	await processTurn();
	
	return res.sendStatus(204);
};
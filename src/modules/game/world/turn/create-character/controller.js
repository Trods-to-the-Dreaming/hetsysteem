// Game
import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';

// Create character
import { reserveCharacterName } from './service.js';

//===============================================================================================//

// Create character
export async function showCreateCharacter(req, res) {
	return res.render('game/world/turn/create-character');
}

// Reserve character name
export async function handleReserveCharacterName(req, res) {
	const { user, world } = req.session;
	const { firstName, lastName } = req.validatedData;

	try {
		const character = await reserveCharacterName({ 
			userId: user.id, 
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
// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';

// Game
import { 
	requireWorldEntered,
	requireCharacterCreated
} from '#modules/game/middleware.js';

// Character
import { showCharacter } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Character
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showCharacter
);

//===============================================================================================//

export default router;
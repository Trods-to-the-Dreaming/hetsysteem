// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';
import { requireValidation } from '#middleware/validate.js';

// Game
import { 
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn
} from '#modules/game/middleware.js';

// Create character
import { reserveCharacterNameSchema } from './validation.js';
import {
	showCreateCharacter,
	handleReserveCharacterName
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Create character
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	showCreateCharacter
);

// Reserve character name
router.post('/reserve-character-name',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(reserveCharacterNameSchema),
	handleReserveCharacterName
);

//===============================================================================================//

export default router;
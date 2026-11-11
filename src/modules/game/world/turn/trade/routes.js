// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';
import { requireValidation } from '#middleware/validate.js';

// Game
import { 
	requireWorldEntered,
	requireCharacterCreated
} from '#modules/game/middleware.js';

// Trade
import { showTrade } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Trade
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showTrade
);

//===============================================================================================//

export default router;
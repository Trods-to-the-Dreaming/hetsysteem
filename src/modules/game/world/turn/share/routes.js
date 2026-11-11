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

// Share
import { showShare } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Share
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showShare
);

//===============================================================================================//

export default router;
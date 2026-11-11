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

// Consume
import { showConsume } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Consume
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showConsume
);

//===============================================================================================//

export default router;
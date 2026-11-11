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

// Produce
import { showProduce } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Produce
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showProduce
);

//===============================================================================================//

export default router;
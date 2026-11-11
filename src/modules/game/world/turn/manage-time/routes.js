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

// Manage time
import { showManageTime } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Manage time
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showManageTime
);

//===============================================================================================//

export default router;
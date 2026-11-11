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

// Manage employment contracts
import { showManageEmploymentContracts } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Manage employment contracts
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showManageEmploymentContracts
);

//===============================================================================================//

export default router;
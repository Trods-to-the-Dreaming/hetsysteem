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

// Manage rental agreements
import { showManageRentalAgreements } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Manage rental agreements
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCharacterCreated,
	showManageRentalAgreements
);

//===============================================================================================//

export default router;
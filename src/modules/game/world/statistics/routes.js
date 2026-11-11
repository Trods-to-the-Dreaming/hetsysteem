// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';

// Game
import { requireWorldEntered } from '#modules/game/middleware.js';

// Statistics
import { showStatistics } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Statistics
router.get('/',
	requireLogin,
	requireWorldEntered,
	showStatistics
);

//===============================================================================================//

export default router;
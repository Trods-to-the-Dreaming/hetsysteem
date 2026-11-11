// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';

// Game
import { requireWorldEntered } from '#modules/game/middleware.js';

// World
import { showMenu } from './controller.js';

import turnRouter 		from './turn/routes.js';
import characterRouter 	from './character/routes.js';
import statisticsRouter from './statistics/routes.js';

//===============================================================================================//

const router = express.Router();

router.use('/turn', 	  turnRouter);
router.use('/character',  characterRouter);
router.use('/statistics', statisticsRouter);

// Menu
router.get('/menu',
	requireLogin,
	requireWorldEntered,
	showMenu
);

//===============================================================================================//

export default router;
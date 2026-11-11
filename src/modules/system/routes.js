// Third party
import express from 'express';

// System
import {
	showHome,
	showAbout,
	showGameMechanics
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Home
router.get('/',
	showHome
);

// About
router.get('/about',
	showAbout
);

// Game mechanics
router.get('/game-mechanics',
	showGameMechanics
);

//===============================================================================================//

export default router;
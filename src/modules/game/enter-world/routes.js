// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';
import { requireValidation } from '#middleware/validate.js';

// Enter world
import { enterWorldSchema } from './validation.js';

import {
	showEnterWorld,
	handleEnterWorld,
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Enter world
router.get('/',
	requireLogin,
	showEnterWorld
);

router.post('/',
	requireLogin,
	requireValidation(enterWorldSchema),
	handleEnterWorld
);

//===============================================================================================//

export default router;
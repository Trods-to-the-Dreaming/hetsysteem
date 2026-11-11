// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';
import { requireValidation } from '#middleware/validate.js';

// Game
import { 
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn
} from '#modules/game/middleware.js';

// Manage cooperative
import { 
	reserveCooperativeNameSchema,
	cancelCooperativeReservationSchema,
	getCooperativeSchema,
	getCharacterSchema 
} from './validation.js';

import { 
	showManageCooperative,
	handleReserveCooperativeName,
	handleCancelCooperativeReservation,
	handleGetCooperative,
	handleGetCharacter
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Manage cooperative
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	showManageCooperative
);

// Reserve cooperative name
router.post('/reserve-cooperative-name',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(reserveCooperativeNameSchema),
	handleReserveCooperativeName
);

// Cancel cooperative reservation
router.post('/cancel-cooperative-reservation',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(cancelCooperativeReservationSchema),
	handleCancelCooperativeReservation
);

// Get cooperative
router.post('/get-cooperative',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(getCooperativeSchema),
	handleGetCooperative
);

// Get cooperative
router.post('/get-character',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(getCharacterSchema),
	handleGetCharacter
);

//===============================================================================================//

export default router;
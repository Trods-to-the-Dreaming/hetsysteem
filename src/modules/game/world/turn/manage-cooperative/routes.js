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
	show,
	handleSuspendReservations,
	handleReserveCooperativeName,
	handleCancelCooperativeReservation,
	handleGetCooperative,
	handleGetCharacter
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Show
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	show
);

// Suspend reservations
router.post('/suspend-reservations',
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	handleSuspendReservations
);

// Reserve cooperative name
router.post('/reserve-cooperative-name',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(reserveCooperativeNameSchema),
	handleReserveCooperativeName
);

// Cancel cooperative reservation
router.post('/cancel-cooperative-reservation',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(cancelCooperativeReservationSchema),
	handleCancelCooperativeReservation
);

// Get cooperative
router.post('/get-cooperative',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(getCooperativeSchema),
	handleGetCooperative
);

// Get cooperative
router.post('/get-character',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(getCharacterSchema),
	handleGetCharacter
);

//===============================================================================================//

export default router;
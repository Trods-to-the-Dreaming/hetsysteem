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

// Manage buildings
import {
	reserveBuildingNameSchema,
	cancelBuildingReservationSchema
} from './validation.js';

import {
	showManageBuildings,
	handleReserveBuildingName,
	handleCancelBuildingReservation
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Manage buildings
router.get('/',
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	showManageBuildings
);

// Reserve building name
router.post('/reserve-building-name',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(reserveBuildingNameSchema),
	handleReserveBuildingName
);

// Cancel building reservation
router.post('/cancel-building-reservation',
	requireLogin,
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(cancelBuildingReservationSchema),
	handleCancelBuildingReservation
);

//===============================================================================================//

export default router;
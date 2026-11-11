// Third party
import express from 'express';

// Middleware
import { requireLogin } from '#middleware/auth.js';
import { requireValidation } from '#middleware/validate.js';

// Game
import { 
	limitGameActionsRate,
	requireWorldEntered,
	requireCanPlayTurn,
	requireToken
} from '#modules/game/middleware.js';

// Turn
import { 
	saveTurnSchema,
	cancelTurnSchema
} from './validation.js';

import {
	handleLoadTurn,
	handleSaveTurn,
	handleCancelTurn,
	triggerProcessTurn
} from './controller.js';

import createCharacterRouter 		   from './create-character/routes.js';
import manageBuildingsRouter 		   from './manage-buildings/routes.js';
import manageEmploymentContractsRouter from './manage-employment-contracts/routes.js';
import manageRentalAgreementsRouter    from './manage-rental-agreements/routes.js';
import produceRouter 				   from './produce/routes.js';
import tradeRouter 					   from './trade/routes.js';
import shareRouter 					   from './share/routes.js';
import manageTimeRouter 			   from './manage-time/routes.js';
import consumeRouter 				   from './consume/routes.js';
import manageCooperativeRouter 	   	   from './manage-cooperative/routes.js';

//===============================================================================================//

const router = express.Router();

router.use('/create-character', 		   createCharacterRouter);
router.use('/manage-buildings', 		   manageBuildingsRouter);
router.use('/manage-employment-contracts', manageEmploymentContractsRouter);
router.use('/manage-rental-agreements',    manageRentalAgreementsRouter);
router.use('/produce', 					   produceRouter);
router.use('/trade', 					   tradeRouter);
router.use('/share', 					   shareRouter);
router.use('/manage-time', 			   	   manageTimeRouter);
router.use('/consume', 					   consumeRouter);
router.use('/manage-cooperative', 		   manageCooperativeRouter);

// Load turn
router.post('/load',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	handleLoadTurn
);

// Save turn
router.post('/save',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(saveTurnSchema),
	handleSaveTurn
);

// Cancel turn
router.post('/cancel',
	limitGameActionsRate,
	requireLogin,
	requireWorldEntered,
	requireCanPlayTurn,
	requireValidation(cancelTurnSchema),
	handleCancelTurn
);

// Process turn
router.get('/process',
	//requireToken,
	triggerProcessTurn
);

//===============================================================================================//

export default router;
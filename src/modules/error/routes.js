// Third party
import express from 'express';

// Error
import { showError } from './controller.js';

//===============================================================================================//

const router = express.Router();

// Error
router.get('/:status',
	showError
);

//===============================================================================================//

export default router;
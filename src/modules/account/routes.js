// Third party
import express from 'express';

// Middleware
import { 
	requireGuest,
	requireLogin
} from '#middleware/auth.js';

import { requireValidation } from '#middleware/validate.js';

// Account
import { 
	limitLoginRate,
	limitRegisterRate,
	limitChangeUsernameRate,
	limitChangePasswordRate
} from './middleware.js';

import {
	loginSchema,
	registerSchema,
	changeUsernameSchema,
	changePasswordSchema
} from './validation.js';

import {
	showLogin,
	handleLogin,
	handleLogout,
	showRegister,
	handleRegister,
	handleDeregister,
	showAccount,
	showChangeUsername,
	handleChangeUsername,
	showChangePassword,
	handleChangePassword
} from './controller.js';

//===============================================================================================//

const router = express.Router();

// Login
router.get('/login',
	requireGuest,
	showLogin
);

router.post('/login',
	limitLoginRate,
	requireGuest,
	requireValidation(loginSchema),
	handleLogin
);

// Logout
router.post('/logout',
	requireLogin,
	handleLogout
);

// Register
router.get('/register',
	requireGuest,
	showRegister
);

router.post('/register',
	limitRegisterRate,
	requireGuest,
	requireValidation(registerSchema),
	handleRegister
);

// Deregister
router.post('/deregister',
	requireLogin,
	handleDeregister
);

// Account
router.get('/',
	requireLogin,
	showAccount
);

// Change username
router.get('/change-username',
	requireLogin,
	showChangeUsername
);

router.post('/change-username',
	limitChangeUsernameRate,
	requireLogin,
	requireValidation(changeUsernameSchema),
	handleChangeUsername
);

// Change password
router.get('/change-password',
	requireLogin,
	showChangePassword
);

router.post('/change-password',
	limitChangePasswordRate,
	requireLogin,
	requireValidation(changePasswordSchema),
	handleChangePassword
);

//===============================================================================================//

export default router;
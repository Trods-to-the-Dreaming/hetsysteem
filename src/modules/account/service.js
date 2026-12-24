// Third party
import bcrypt from 'bcrypt';

// Utils
import knex from '#utils/db.js';
import { BusinessError } from '#utils/errors.js';

// Account
import { ACCOUNT_ERROR } from './error.js';

import {
	findUserById,
	findUserByName,
	findInvitationForUpdate,
	insertUser,
	deleteUser,
	insertTurns,
	updateUsername,
	updatePassword,
	updateInvitation
} from './repository.js';

//===============================================================================================//

// Login
export async function login({ username, 
							  password }) {
	const user = await findUserByName({ username });
	
	if (!user)
		throw new BusinessError(ACCOUNT_ERROR.INVALID_CREDENTIALS);

	const passwordOK = await bcrypt.compare(password, user.hashedPassword);
	
	if (!passwordOK )
		throw new BusinessError(ACCOUNT_ERROR.INVALID_CREDENTIALS);

	return user;
}

// Register
export function register({ username, 
						   password,
						   invitationToken }) {
	return knex.transaction(async (trx) => {
		const invitation = await findInvitationForUpdate({ 
			invitationToken,
			trx
		});
		
		if (!invitation || invitation.status !== 'unused')
			throw new BusinessError(ACCOUNT_ERROR.INVALID_INVITATION_TOKEN);	
		
		const hashedPassword = await bcrypt.hash(password, 8);
		
		let userId;
		try {
			[userId] = await insertUser({ 
				username, 
				hashedPassword,
				invitationId: invitation.id,
				trx
			});
		} catch (err) {
			if (err.code === 'ER_DUP_ENTRY')
				throw new BusinessError(ACCOUNT_ERROR.USERNAME_TAKEN);	
			
			throw err;
		}
		
		await insertTurns({
			userId,
			trx
		});
		
		await updateInvitation({
			invitationId: invitation.id,
			status: 'used',
			usedAt: trx.fn.now(),
			trx
		});
		
		const user = await findUserById({ 
			userId,
			trx
		});
		
		return user;
	});
}

// Deregister
export function deregister(userId) {
	return knex.transaction(async (trx) => {
		const user = await findUserById({
            userId,
            trx
        });
		
		await deleteUser({
			userId,
			trx
		});
		
		await updateInvitation({
			invitationId: user.invitationId,
            status: 'released',
            releasedAt: trx.fn.now(),
			trx
		});
	});
}

// Change username
export async function changeUsername({ userId,
									   newUsername,
									   password }) {
	const user = await findUserById({ userId });
	
	const passwordOK = await bcrypt.compare(password, user.hashedPassword);
	
	if (!passwordOK)
		throw new BusinessError(ACCOUNT_ERROR.PASSWORD_WRONG);

	try {
		await updateUsername({ 
			userId, 
			newUsername 
		});
	} catch (err) {
		if (err.code === 'ER_DUP_ENTRY')
			throw new BusinessError(ACCOUNT_ERROR.USERNAME_TAKEN);
		
		throw err;
	}
}

// Change password
export async function changePassword({ userId, 
									   newPassword,
									   password }) {
	const user = await findUserById({ userId });
	
	const passwordOK = await bcrypt.compare(password, user.hashedPassword);
	
	if (!passwordOK)
		throw new BusinessError(ACCOUNT_ERROR.PASSWORD_WRONG);
	
	const hashedNewPassword = await bcrypt.hash(newPassword, 8);
	await updatePassword({ 
		userId, 
		hashedNewPassword 
	});
}
import { z } from 'zod';
//-----------------------------------------------------------------------------------------------//
import { 
	firstNameSchema,
	lastNameSchema
} from '#modules/game/world/turn/create-character/validation.js'

//===============================================================================================//

const MIN_COOPERATIVE_NAME_LENGTH = 2;
const MAX_COOPERATIVE_NAME_LENGTH = 32;
const COOPERATIVE_NAME_REGEX = /^[\p{L}\p{N}]+(?:[ '\-.:?!&][\p{L}\p{N}]+)*$/u

//===============================================================================================//

const cooperativeNameSchema = z
	.string()
	.min(MIN_COOPERATIVE_NAME_LENGTH)
	.max(MAX_COOPERATIVE_NAME_LENGTH)
	.regex(COOPERATIVE_NAME_REGEX)
	.refine((ln) => ln === ln.trim());

//===============================================================================================//

export const manageCooperativeSchema = z.strictObject({
	leaveAction: z.boolean(),
	joinAction: z.strictObject({ 
			cooperativeId: z.coerce.number().int().nullable() 
		}).nullable(),
	foundAction: z.strictObject({
			cooperativeId: z.coerce.number().int(),
			isOpen: z.boolean(),
			maxMembers: z.coerce.number().int()
		}).nullable(),
	inviteActions: z.array(
			z.strictObject({
				inviteeId: z.coerce.number().int()
			})
		)
});
//-----------------------------------------------------------------------------------------------//
export const reserveCooperativeNameSchema = z.strictObject({
	cooperativeName: cooperativeNameSchema
});
//-----------------------------------------------------------------------------------------------//
export const cancelCooperativeNameSchema = z.strictObject({
	cooperativeId: z.coerce.number().int().positive()
});
//-----------------------------------------------------------------------------------------------//
export const getCooperativeSchema = z.strictObject({
	cooperativeName: cooperativeNameSchema
});
//-----------------------------------------------------------------------------------------------//
export const getCharacterSchema = z.strictObject({
	firstName: firstNameSchema,
	lastName: lastNameSchema
});
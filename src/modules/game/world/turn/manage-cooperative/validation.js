// Third party
import { z } from 'zod';

// Utils
import { uniqueArray } from '#utils/validation.js'

// Turn
import { 
	firstNameSchema,
	lastNameSchema
} from '#modules/game/world/turn/create-character/validation.js'

//===============================================================================================//

// Constants
const MIN_COOPERATIVE_NAME_LENGTH = 2;
const MAX_COOPERATIVE_NAME_LENGTH = 32;
const COOPERATIVE_NAME_REGEX = /^[\p{L}\p{N}]+(?:[ '\-.:?!&][\p{L}\p{N}]+)*$/u

// Helper schema's
const leaveActionSchema = z.literal(true).nullable();

const joinActionSchema = z.strictObject({ 
		cooperativeId: z.coerce.number().int().nullable() 
	}).nullable();

const foundActionSchema = z.strictObject({
		cooperativeId: z.coerce.number().int(),
		isOpen: z.boolean(),
		capacity: z.coerce.number().int()
	}).nullable();

const inviteActionSchema = z.strictObject({
		inviteeId: z.coerce.number().int()
	});

const cooperativeNameSchema = z
	.string()
	.min(MIN_COOPERATIVE_NAME_LENGTH)
	.max(MAX_COOPERATIVE_NAME_LENGTH)
	.regex(COOPERATIVE_NAME_REGEX)
	.refine((ln) => ln === ln.trim());

//===============================================================================================//

// Manage cooperative
export const manageCooperativeSchema = z.strictObject({
	leaveAction: leaveActionSchema,
	joinAction: joinActionSchema,
	foundAction: foundActionSchema,
	inviteActions: uniqueArray({ 
			schema: inviteActionSchema, 
			property: 'inviteeId'
		})
});

// Reserve cooperative name
export const reserveCooperativeNameSchema = z.strictObject({
	cooperativeName: cooperativeNameSchema
});

// Cancel cooperative reservation
export const cancelCooperativeReservationSchema = z.strictObject({
	cooperativeId: z.coerce.number().int().positive()
});

// Get cooperative
export const getCooperativeSchema = z.strictObject({
	cooperativeName: cooperativeNameSchema
});

// Get cooperative
export const getCharacterSchema = z.strictObject({
	firstName: firstNameSchema,
	lastName: lastNameSchema
});
// Third party
import { z } from 'zod';

// Utils
import { uniqueArray } from '#utils/validation.js'

//===============================================================================================//

// Constants
const MIN_BUILDING_NAME_LENGTH = 2;
const MAX_BUILDING_NAME_LENGTH = 32;
const BUILDING_NAME_REGEX = /^[\p{L}\p{N}]+(?:[ '\-.:?!&][\p{L}\p{N}]+)*$/u

// Helper schema's
const demolishActionSchema = z.strictObject({
	buildingId: z.coerce.number().int().positive()
});

const constructActionSchema = z.strictObject({
	buildingId: z.coerce.number().int().positive(),
	buildingTypeId: z.coerce.number().int().positive()
});

const buildingNameSchema = z
	.string()
	.min(MIN_BUILDING_NAME_LENGTH)
	.max(MAX_BUILDING_NAME_LENGTH)
	.regex(BUILDING_NAME_REGEX)
	.refine((bn) => bn === bn.trim());

//===============================================================================================//

// Manage buildings
export const manageBuildingsSchema = z.strictObject({
	demolishActions: uniqueArray({ 
			schema: demolishActionSchema, 
			property: 'buildingId'
		}),
	constructActions: uniqueArray({ 
			schema: constructActionSchema, 
			property: 'buildingId'
		})
});

// Reserve building name
export const reserveBuildingNameSchema = z.strictObject({
	buildingName: buildingNameSchema
});

// Cancel building reservation
export const cancelBuildingReservationSchema = z.strictObject({
	buildingId: z.coerce.number().int().positive()
});
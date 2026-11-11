// Third party
import { z } from 'zod';

// Utils
import { uniqueArray } from '#utils/validation.js'

//===============================================================================================//

// Helper schema's
const vacateActionSchema = z.strictObject({
	rentalAgreementId: z.coerce.number().int().positive()
});

const rentActionSchema = z.strictObject({
	capacity: z.coerce.number().int().positive(),
	maxDailyRent: z.coerce.number().int().positive()
});

const evictActionSchema = z.strictObject({
	rentalAgreementId: z.coerce.number().int().positive()
});

const rentOutActionSchema = z.strictObject({
	capacity: z.coerce.number().int().positive(),
	minDailyRent: z.coerce.number().int().positive()
});

//===============================================================================================//

// Manage rental agreements
export const manageRentalAgreementsSchema = z.strictObject({
	vacateAction: vacateActionSchema,
	rentAction: rentActionSchema,
	evictActions: uniqueArray({ 
			schema: evictActionSchema, 
			property: 'rentalAgreementId'
		}),
	rentOutActions: uniqueArray({ 
			schema: rentOutActionSchema, 
			property: 'residenceId'
		})
});
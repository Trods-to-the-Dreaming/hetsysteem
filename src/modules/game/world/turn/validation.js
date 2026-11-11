// Third party
import { z } from 'zod';

// Utils
import { BadRequestError } from '#utils/errors.js';

// Turn
import { createCharacterSchema }		   from './create-character/validation.js'
import { manageBuildingsSchema }		   from './manage-buildings/validation.js'
import { manageEmploymentContractsSchema } from './manage-employment-contracts/validation.js'
import { manageRentalAgreementsSchema }    from './manage-rental-agreements/validation.js'
import { produceSchema }                   from './produce/validation.js'
import { tradeSchema }                     from './trade/validation.js'
import { shareSchema }                     from './share/validation.js'
import { manageTimeSchema }				   from './manage-time/validation.js'
import { consumeSchema }                   from './consume/validation.js'
import { manageCooperativeSchema }         from './manage-cooperative/validation.js'

//===============================================================================================//

// Turn schema's
export const birthTurnSchema = z.strictObject({
	createCharacterActions:   createCharacterSchema,
	manageCooperativeActions: manageCooperativeSchema
});

export const normalTurnSchema = z.strictObject({
	manageBuildingsActions: 		  manageBuildingsSchema,
	manageEmploymentContractsActions: manageEmploymentContractsSchema,
	manageRentalAgreementsActions:    manageRentalAgreementsSchema,
	produceActions: 				  produceSchema,
	tradeActions:					  tradeSchema,
	shareActions:					  shareSchema,
	manageTimeActions: 			   	  manageTimeSchema,
	consumeActions: 				  consumeSchema,
	manageCooperativeActions: 		  manageCooperativeSchema
});

//===============================================================================================//

export function validatePhaseActions({ turnSchema,
									   phaseActions }) {
	const result = turnSchema.safeParse(phaseActions);
			
	if (!result.success) 
		throw new BadRequestError(z.prettifyError(result.error));
	
	return result.data;
}

//===============================================================================================//

// Save turn
export const saveTurnSchema = z.strictObject({
	phaseActions: z.record(z.string(), z.unknown())
});

// Cancel turn
export const cancelTurnSchema = z.strictObject({
	fromPhaseIndex: z.number().int().nonnegative().optional()
});
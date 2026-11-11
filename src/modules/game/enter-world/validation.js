// Third party
import { z } from 'zod';

//===============================================================================================//

// Enter world
export const enterWorldSchema = z.strictObject({
	worldId: z.coerce.number().int().positive()
});
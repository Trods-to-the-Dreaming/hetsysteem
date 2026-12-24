// Utils
import { BadRequestError } from '#utils/errors.js';

// Enter world
import {
	listAllWorlds,
	findWorld
} from './repository.js';

//===============================================================================================//

// Messages
const MSG_INVALID_WORLD = 'Deze wereld bestaat niet.';

//===============================================================================================//

// Enter world
export async function prepareEnterWorldOptions() {
	const worlds = await listAllWorlds();
	
	return { worlds };
}

export async function enterWorld({ userId,
								   formState }) {
	const { worldId } = formState;
	
	const world = await findWorld({ worldId });
	if (!world) 
		throw new BadRequestError(MSG_INVALID_WORLD);

	return world;
}
// Utils
import knex from '#utils/db.js';

// Game
import { 
	BIRTH_PHASES,
	NORMAL_PHASES 
} from '#modules/game/rules.js';
/*import { 
	GAME_ERROR,
	GameError 
} from '#modules/game/error.js';*/

// Turn
import { 
	URL as createCharacterURL,
	loadActions as loadCreateCharacterActions,
	saveActions as saveCreateCharacterActions,
	processActions as processCreateCharacterActions 
} from './create-character/service.js';

import { 
	URL as manageBuildingsURL,
	loadActions as loadManageBuildingsActions,
	saveActions as saveManageBuildingsActions,
	processActions as processManageBuildingsActions
} from './manage-buildings/service.js';

import { 
	URL as manageEmploymentContractsURL,
	loadActions as loadManageEmploymentContractsActions,
	saveActions as saveManageEmploymentContractsActions,
	processActions as processManageEmploymentContractsActions
} from './manage-employment-contracts/service.js';

import { 
	URL as manageRentalAgreementsURL,
	loadActions as loadManageRentalAgreementsActions,
	saveActions as saveManageRentalAgreementsActions,
	processActions as processManageRentalAgreementsActions
} from './manage-rental-agreements/service.js';

import { 
	URL as produceURL,
	loadActions as loadProduceActions,
	saveActions as saveProduceActions,
	processActions as processProduceActions
} from './produce/service.js';

import { 
	URL as tradeURL,
	loadActions as loadTradeActions,
	saveActions as saveTradeActions,
	processActions as processTradeActions
} from './trade/service.js';

import { 
	URL as shareURL,
	loadActions as loadShareActions,
	saveActions as saveShareActions,
	processActions as processShareActions
} from './share/service.js';

import { 
	URL as consumeURL,
	loadActions as loadConsumeActions,
	saveActions as saveConsumeActions,
	processActions as processConsumeActions
} from './consume/service.js';

import { 
	URL as manageCooperativeURL,
	loadActions as loadManageCooperativeActions,
	saveActions as saveManageCooperativeActions,
	processActions as processManageCooperativeActions
} from './manage-cooperative/service.js';

import {
	birthTurnSchema,
	normalTurnSchema,
	validatePhaseActions
} from './validation.js';

import {
	listProductTypes,
	listRecreationTypes,
	listBuildingTypes,
	listJobTypes,
	lockTurn,
	findTurn,
	updateTurn,
	findCharacter,
	findCharacterState,
	findProducts,
	findBuildings,
	findReservedBuildings,
	findConstructionSites,
	//insertBuilding,
	deleteUnreferencedBuildings,
	findEmployeeContracts,
	findEmployerContracts,
	findSelfEmploymentContracts,
	findTenantAgreements,
	findLandlordAgreements,
	findCooperative,
	deleteUnreferencedCooperatives,
	/*deleteUnusedBuilding,
	deleteAllUnusedBuildings,
	deleteUnusedCooperative,*/
	startProcessActions,
	finishProcessActions
} from './repository.js';

//===============================================================================================//

const PHASE_URLS = {
	createCharacter: createCharacterURL,
	manageBuildings: manageBuildingsURL,
	manageEmploymentContracts: manageEmploymentContractsURL,
	manageRentalAgreements: manageRentalAgreementsURL,
	produce: produceURL,
	trade: tradeURL,
	share: shareURL,
	consume: consumeURL,
	manageCooperative: manageCooperativeURL,
};

// Load
async function loadConstants({ characterState,
							   trx }) {
	if (!characterState) {
		const [
			jobTypes,
			recreationTypes
		] = await Promise.all([
			listJobTypes(trx),
			listRecreationTypes(trx)
		]);
		
		return {
			jobTypes,
			recreationTypes
		};
	}
	
	const [
		productTypes,
		buildingTypes
	] = await Promise.all([
		listProductTypes(trx),
		listBuildingTypes(trx)
	]);
	
	return {
		productTypes,
		buildingTypes
	};
}

async function loadCharacterData({ character,
								   characterState,
								   trx }) {
	if (!character) {
		return {
			firstName: null,
			lastName: null,
			cooperative: null
		}
	}
	
	const characterId = character.id;
	
	if (!characterState) {
		const cooperative = await findCooperative({ characterId, trx });
		
		return {
			firstName: character.firstName,
			lastName: character.lastName,
			cooperative: cooperative ?? null
		}
	}
	
	const [
		products,
		buildings,
		reservedBuildings,
		constructionSites,
		employeeContracts,
		employerContracts,
		selfEmploymentContracts,
		tenantAgreements,
		landlordAgreements,
		cooperative
	] = await Promise.all([
		findProducts({ characterId, trx }),
		findBuildings({ characterId, trx }),
		findReservedBuildings({ characterId, trx }),
		findConstructionSites({ characterId, trx }),
		findEmployeeContracts({ characterId, trx }),
		findEmployerContracts({ characterId, trx }),
		findSelfEmploymentContracts({ characterId, trx }),
		findTenantAgreements({ characterId, trx }),
		findLandlordAgreements({ characterId, trx }),
		findCooperative({ characterId, trx })
	]);
	
	return {
		firstName: character.firstName,
		lastName: character.lastName,
		hoursAvailable: characterState.hoursAvailable,
		tiles: characterState.tiles,
		products,
		buildings,
		reservedBuildings,
		constructionSites,
		employeeContracts,
		employerContracts,
		selfEmploymentContracts,
		tenantAgreements,
		landlordAgreements,
		cooperative: cooperative ?? null,
	}
}

async function loadPhaseActions({ character,
								  characterState,
								  isSaved,
								  trx }) {	
	if (!isSaved) {
		if (!characterState) {
			return {
				createCharacterActions: null,	
				manageCooperativeActions: null	
			};
		}
		
		return {
			manageBuildingsActions: null,	
			manageEmploymentContractsActions: null,	
			manageRentalAgreementsActions: null,	
			produceActions: null,	
			tradeActions: null,	
			shareActions: null,	
			consumeActions: null,	
			manageCooperativeActions: null	
		};
	}
	
	const characterId = character.id;
	
	if (!characterState) {
		const [
			createCharacterActions,
			manageCooperativeActions
		] = await Promise.all([
			loadCreateCharacterActions({ characterId, trx }),
			loadManageCooperativeActions({ characterId, trx })
		]);
		
		return {
			createCharacterActions,
			manageCooperativeActions
		};
	}
	
	const [
		manageBuildingsActions,
		manageEmploymentContractsActions,
		manageRentalAgreementsActions,
		produceActions,
		tradeActions,
		shareActions,
		consumeActions,
		manageCooperativeActions
	] = await Promise.all([
		loadManageBuildingsActions({ characterId, trx }),
		loadManageEmploymentContractsActions({ characterId, trx }),
		loadManageRentalAgreementsActions({ characterId, trx }),
		loadProduceActions({ characterId, trx }),
		loadTradeActions({ characterId, trx }),
		loadShareActions({ characterId, trx }),
		loadConsumeActions({ characterId, trx }),
		loadManageCooperativeActions({ characterId, trx })
	]);
	
	return {
		manageBuildingsActions,
		manageEmploymentContractsActions,
		manageRentalAgreementsActions,
		produceActions,
		tradeActions,
		shareActions,
		consumeActions,
		manageCooperativeActions
	};
}

function loadPhaseURLs(characterState) {
	const phaseURLs = characterState ? NORMAL_PHASES : BIRTH_PHASES;

	return phaseURLs.map(phase => PHASE_URLS[phase]);
}

// Save
async function saveNormalTurn({ characterId,
								phaseActions,
								trx }) {
	const validatedPhaseActions = validatePhaseActions({
		turnSchema: normalTurnSchema,
		phaseActions
	});
	
	const {
		manageBuildingsActions,
		manageEmploymentContractsActions,
		manageRentalAgreementsActions,
		produceActions,
		tradeActions,
		shareActions,
		consumeActions,
		manageCooperativeActions
	} = validatedPhaseActions;
	
	await saveManageBuildingsActions({ 
		characterId,
		actions: manageBuildingsActions,
		trx
	});
	await saveManageEmploymentContractsActions({ 
		characterId,
		actions: manageEmploymentContractsActions,
		trx
	});
	await saveManageRentalAgreementsActions({ 
		characterId,
		actions: manageRentalAgreementsActions,
		trx
	});
	await saveProduceActions({ 
		characterId,
		actions: produceActions,
		trx
	});
	await saveTradeActions({ 
		characterId,
		actions: tradeActions,
		trx
	});
	await saveShareActions({ 
		characterId,
		actions: shareActions,
		trx
	});
	await saveConsumeActions({ 
		characterId,
		actions: consumeActions,
		trx
	});
	await saveManageCooperativeActions({ 
		characterId,
		actions: manageCooperativeActions,
		trx
	});
	
	await deleteUnreferencedBuildings({ 
		ownerId: characterId, 
		trx 
	});
	await deleteUnreferencedCooperatives({ 
		founderId: characterId,
		trx 
	});
}

async function saveBirthTurn({ characterId,
							   phaseActions,
							   trx }) {
	const validatedPhaseActions = validatePhaseActions({
		turnSchema: birthTurnSchema,
		phaseActions
	});
	
	const {
		createCharacterActions,
		manageCooperativeActions
	} = validatedPhaseActions;

	await saveCreateCharacterActions({ 
		characterId,
		actions: createCharacterActions,
		trx
	});
	await saveManageCooperativeActions({ 
		characterId,
		actions: manageCooperativeActions,
		trx
	});
	
	await deleteUnreferencedCooperatives({ 
		founderId: characterId,
		trx 
	});
}

// Clean up DB
async function deleteUnreferenced({ characterId,
									characterState,
									fromPhaseIndex = 0,
									trx = knex }) {
	if (!characterState) {
		if (fromPhaseIndex <= BIRTH_PHASES.indexOf('manageCooperative')) {
			await deleteUnreferencedCooperatives({ founderId: characterId, trx });
		}
	}
	
	if (fromPhaseIndex <= NORMAL_PHASES.indexOf('manageBuildings')) {
		await deleteUnreferencedBuildings({ ownerId: characterId, trx });
	}
	
	if (fromPhaseIndex <= NORMAL_PHASES.indexOf('manageCooperative')) {
		await deleteUnreferencedCooperatives({ founderId: characterId, trx });
	}
}

//===============================================================================================//

// Load turn
export function loadTurn({ userId, 
						   worldId }) {
	return knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId,
			trx
		});
	
		const characterState = character
			? await findCharacterState({
				characterId: character.id,
				trx
			})
			: undefined;
		
		const { isSaved } = await findTurn({
			userId,
			worldId,
			trx
		});
		
		if (character) {
			await deleteUnreferenced({
				characterId: character.id,
				characterState,
				trx
			});
		}
		
		const constants = await loadConstants({
			characterState,
			trx
		});
		
		const characterData = await loadCharacterData({
			character,
			characterState,
			trx
		});
		
		const phaseActions = await loadPhaseActions({
			character,
			characterState,
			isSaved,
			trx
		});

		const phaseURLs = loadPhaseURLs(characterState);
		
		const now = new Date();
		const nextProcessAt = new Date(now);

		nextProcessAt.setUTCHours(2, 0, 0, 0);

		if (nextProcessAt <= now) {
		  nextProcessAt.setUTCDate(nextProcessAt.getUTCDate() + 1);
		}

		const expiresAt = nextProcessAt.getTime();
		
		return {
			type: characterState ? 'normal' : 'birth',
			constants,
			character: characterData,
			phaseActions,
			phaseURLs,
			isSaved,
			expiresAt
		};
	});
}

// Save turn
export function saveTurn({ userId, 
						   worldId,
						   phaseActions }) {
	return knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId,
			trx
		});
		
		const characterId = character.id;

		const characterState = await findCharacterState({
			characterId,
			trx
		}); 
		
		if (characterState) {
			await saveNormalTurn({
				characterId,
				phaseActions,
				trx
			});
		} else {
			await saveBirthTurn({
				characterId,
				phaseActions,
				trx
			});
		}
		
		await updateTurn({
			userId,
			worldId,
			trx
		});
	});
}

// Cancel turn
export function cancelTurn({ userId, 
							 worldId,
							 fromPhaseIndex = 0 }) {
	return knex.transaction(async (trx) => {
		await lockTurn({
            userId,
            worldId,
            trx
        });
		
		const character = await findCharacter({
			userId,
			worldId,
			trx
		});
		
		if (character) {
			const characterId = character.id;
			
			const characterState = await findCharacterState({
				characterId,
				trx
			});
			
			await deleteUnreferenced({
				characterId,
				characterState,
				fromPhaseIndex,
				trx
			});
		}
	});
}

// Process turn
export async function processTurn() {
	const [runId] = await startProcessActions();
	
	try {
		await knex.transaction(async (trx) => {
			await processCreateCharacterActions(trx);
			/*await processManageBuildings(trx);
			await processManageEmploymentContracts(trx);
			await processManageRentalAgreements(trx);
			await processProduce(trx);
			await processTrade(trx);
			await processShare(trx);
			await processConsume(trx);*/
			await processManageCooperativeActions(trx);
			//await processFinishTurn(trx);
		});

		await finishProcessActions({ 
			runId, 
			status: 'success'
		});
	} catch (err) {
		await finishProcessActions({ 
			runId, 
			status: 'failed', 
			errorMessage: err.message
		});
		
		throw err;
	}
}
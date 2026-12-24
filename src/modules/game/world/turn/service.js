// Utils
import knex from '#utils/db.js';

// Game
import { 
	BIRTH_PHASES,
	NORMAL_PHASES
} from '#modules/game/rules.js';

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
	listAllProductTypes,
	listAllRecreationTypes,
	listAllConstructibleBuildingTypes,
	findConstructionSiteType,
	listAllJobTypes,
	findTurnForUpdate,
	updateTurn,
	findCharacter,
	findCharacterState,
	listProducts,
	listCurrentBuildings,
	listConstructBuildings,
	listBuyBuildings,
	listRequestBuildings,
	deleteUnreferencedBuildings,
	listEmployeeContracts,
	listEmployerContracts,
	listSelfEmploymentContracts,
	listTenantAgreements,
	listLandlordAgreements,
	findCurrentCooperative,
	findJoinCooperative,
	findFoundCooperative,
	deleteUnreferencedCooperatives,
	listCurrentMembers,
	listInviteMembers,
	insertCronRun,
	updateCronRun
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
function calculateExpiresAt() {
	const now = new Date();
	const nextProcessAt = new Date(now);

	nextProcessAt.setUTCHours(2, 0, 0, 0);

	if (nextProcessAt <= now) {
	  nextProcessAt.setUTCDate(nextProcessAt.getUTCDate() + 1);
	}

	return nextProcessAt.getTime();
}

async function loadBirthTurnConstants(trx) {
	const [
		jobTypes,
		recreationTypes
	] = await Promise.all([
		listAllJobTypes(trx),
		listAllRecreationTypes(trx)
	]);

	return {
		jobTypes,
		recreationTypes
	};
}

async function loadNormalTurnConstants(trx) {
	const [
		productTypes,
		constructionSiteType,
		constructibleBuildingTypes
	] = await Promise.all([
		listAllProductTypes(trx),
		findConstructionSiteType(trx),
		listAllConstructibleBuildingTypes(trx)
	]);
	
	return {
		productTypes,
		constructionSiteType,
		constructibleBuildingTypes
	};
}

async function loadBirthTurnState({ character,
									isSaved,
									trx }) {
	const joinCooperative = isSaved
		? await findJoinCooperative({ characterId: character.id, trx })
		: null;
	
	return {
		firstName: character?.firstName ?? null,
		lastName: character?.lastName ?? null,
		cooperatives: {
			current: null,
			join: joinCooperative,
			found: null
		}
	}
}

async function loadNormalTurnState({ character,
									 characterState,
									 isSaved,
									 trx }) {
	const characterId = character.id;
	
	const [
		products,
		currentBuildings,
		constructBuildings,
		buyBuildings,
		requestBuildings,
		employeeContracts,
		employerContracts,
		selfEmploymentContracts,
		tenantAgreements,
		landlordAgreements,
		currentCooperative,
		joinCooperative,
		foundCooperative,
		currentMembers,
		inviteMembers
	] = await Promise.all([
		listProducts({ characterId, trx }),
		listCurrentBuildings({ characterId, trx }),
		isSaved ? listConstructBuildings({ characterId, trx }) : null,
		isSaved ? listBuyBuildings({ characterId, trx }) : null,
		isSaved ? listRequestBuildings({ characterId, trx }) : null,
		listEmployeeContracts({ characterId, trx }),
		listEmployerContracts({ characterId, trx }),
		listSelfEmploymentContracts({ characterId, trx }),
		listTenantAgreements({ characterId, trx }),
		listLandlordAgreements({ characterId, trx }),
		findCurrentCooperative({ characterId, trx }),
		isSaved ? findJoinCooperative({ characterId, trx }) : null,
		isSaved ? findFoundCooperative({ characterId, trx }) : null,
		listCurrentMembers({ characterId, trx }),
		listInviteMembers({ characterId, trx })
	]);
	
	return {
		firstName: character.firstName,
		lastName: character.lastName,
		hoursAvailable: characterState.hoursAvailable,
		tiles: characterState.tiles,
		products,
		buildings: {
			current: currentBuildings,
			construct: constructBuildings,
			buy: buyBuildings,
			request: requestBuildings
		},
		employeeContracts,
		employerContracts,
		selfEmploymentContracts,
		tenantAgreements,
		landlordAgreements,
		cooperatives: {
			current: currentCooperative,
			join: joinCooperative,
			found: foundCooperative
		},
		member: {
			current: currentMembers,
			invite: inviteMembers
		}
	}
}

async function loadBirthTurnActions({ characterId,
									  isSaved,
									  trx }) {
	if (!isSaved) {
		return {
			createCharacterActions: null,
			manageCooperativeActions: null
		};
	}
	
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

async function loadNormalTurnActions({ characterId,
									   isSaved,
									   trx }) {
	if (!isSaved) {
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

async function loadBirthTurn({ character,
							   isSaved,
							   trx }) {
	if (character) {
		await deleteUnreferencedCooperatives({ founderId: character.id, trx });
	}
	
	const [
		constants, 
		turnState, 
		phaseActions
	] = await Promise.all([
		loadBirthTurnConstants(trx),
		loadBirthTurnState({ character, isSaved, trx }),
		loadBirthTurnActions({ characterId: character?.id, isSaved, trx })
	]);
	
	const phaseURLs = BIRTH_PHASES;
	
	return {
		type: 'birth',
		constants,
		...turnState,
		phaseActions,
		phaseURLs
	}
}

async function loadNormalTurn({ character,
								characterState,
								isSaved,
								trx }) {
	if (character) {
		await deleteUnreferencedCooperatives({ founderId: character.id, trx });
		await deleteUnreferencedBuildings({ ownerId: character.id, trx });
	}
	
	const [
		constants, 
		turnState, 
		phaseActions
	] = await Promise.all([
		loadNormalTurnConstants(trx),
		loadNormalTurnState({ character, characterState, isSaved, trx }),
		loadNormalTurnActions({ characterId: character.id, isSaved, trx })
	]);
	
	const phaseURLs = NORMAL_PHASES;
	
	return {
		type: 'normal',
		constants,
		...turnState,
		phaseActions,
		phaseURLs
	}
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
	
	await deleteUnreferencedBuildings({ ownerId: characterId, trx });
	await deleteUnreferencedCooperatives({ founderId: characterId, trx });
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
	
	await deleteUnreferencedCooperatives({ founderId: characterId, trx });
}

// Clean up DB
async function deleteUnreferenced({ characterId,
									characterState,
									trx = knex }) {
	if (!characterState) {
		await deleteUnreferencedCooperatives({ founderId: characterId, trx });
		return;
	}
	
	await deleteUnreferencedBuildings({ ownerId: characterId, trx });
	await deleteUnreferencedCooperatives({ founderId: characterId, trx });
}

//===============================================================================================//

// Load turn
/*export function loadTurn({ userId, 
						   worldId }) {
	return knex.transaction(async (trx) => {
		await findTurnForUpdate({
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
}*/


// Load turn
export function loadTurn({ userId, 
						   worldId }) {
	return knex.transaction(async (trx) => {
		const { isSaved } = await findTurnForUpdate({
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
		
		const turnData = {
			character,
			characterState,
			isSaved
		}
		
		const result = characterState
			? await loadNormalTurn({ ...turnData, trx })
			: await loadBirthTurn({ ...turnData, trx })
		
		return {
			...result,
			isSaved,
			expiresAt: calculateExpiresAt()
		};
	});
}

// Save turn
export function saveTurn({ userId, 
						   worldId,
						   phaseActions }) {
	return knex.transaction(async (trx) => {
		await findTurnForUpdate({
            userId,
            worldId,
            trx
        });
		
		const { id: characterId } = await findCharacter({
			userId,
			worldId,
			trx
		});
		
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
							 worldId }) {
	return knex.transaction(async (trx) => {
		await findTurnForUpdate({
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
				trx
			});
		}
	});
}

// Process turn
export async function processTurn() {
	const [cronRunId] = await insertCronRun();
	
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

		await updateCronRun({ 
			cronRunId, 
			status: 'success'
		});
	} catch (err) {
		await updateCronRun({ 
			cronRunId, 
			status: 'failed', 
			errorMessage: err.message
		});
		
		throw err;
	}
}
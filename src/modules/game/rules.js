// Turn phases
export const BIRTH_PHASES = [
	'createCharacter',
	'manageCooperative'
];
export const NORMAL_PHASES = [
	'manageBuildings',
	/*'manageEmploymentContracts',
	'manageRentalAgreements',
	'produce',
	'trade',
	'share',
	'consume',*/
	'manageCooperative'
];

export const HOURS_FULLTIME = 8;
export const YEARS_PER_TURN = 3;
export const MAX_AGE = 90;
export const HEALTH_GAIN_FACTOR = 0.1;
export const HEALTH_LOSS_FACTOR = 1;
//export const BRICKS_NEEDED = 5;

export const COOPERATIVE = Object.freeze({
	MIN_CAPACITY: 2,
	MAX_CAPACITY: 100
});

export const FOOD = Object.freeze({
	NEEDED: 3,
	MAX: 4
});

export const MEDICAL_CARE = Object.freeze({
	NEEDED: 1,
	MAX: 2
});

export const EDUCATION_LEVEL = Object.freeze([
	'Ongeschoold (0)',
	'Primair (1)',
	'Primair (2)',
	'Secundair (3)',
	'Secundair (4)',
	'Bachelor (5)',
	'Master (6)'
 ]);
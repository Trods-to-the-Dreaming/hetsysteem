/*Nog te doen op Combell:
ALTER TABLE `hetsysteem`.`characters` 
CHANGE COLUMN `has_confirmed_consumption` `has_confirmed_survive` TINYINT(1) NOT NULL DEFAULT '0' ,
CHANGE COLUMN `has_confirmed_orders` `has_confirmed_trade` TINYINT(1) NOT NULL DEFAULT '0' ,
CHANGE COLUMN `has_confirmed_hours` `has_confirmed_spend_time` TINYINT(1) NOT NULL DEFAULT '0' ;
*/

// Nog te doen op beide: job_contracts koppelen aan gebouw?

// Dagelijkse invoer:
// 1/ overleven: 
//		invoeren in action_survive
// 2/ handel drijven: 
//		invoeren in action_buy_product, action_sell_product, action_buy_building en action_sell_building
// 3/ tijd besteden:
//		beperkt door characters (hours_available) en door contracts, courses en recreation
//		invoeren in action_work, action_learn en action_relax
// 4/ contracten beheren:
//		ontslag nemen en ontslaan beperkt door contracts
//		invoeren in action_apply, action_recruit, action_resign, action_dismiss
// 5/ gebouwen beheren:
//		invoeren in action_build, action_boost
// 6/ giften:
//		geld of producten
//		updaten in characters (balance) en character_products

// Nachtelijke verwerking:
// 1/ produceren:
//		uitvoeren op basis van action_work en characters (balance)
//		beïnvloed door characters (education), character_job_experience, employer_boosts, global_resources (litter)
//		updaten in characters (balance) en character_products
//		bijhouden hoeveel zwerfvuil wordt geproduceerd en pas op einde updaten
// 2/ consumeren:
//		uitvoeren op basis van action_survive, action_learn en action_relax


// 1/ consumptie van voedsel en medische zorg:
//		op basis van action_survive
//		verwijderen uit character_products
//		updaten characters
// 2/ consumptie van opleiding en ontspanning:
//		op basis van action_learn en action_relax
//		verwijderen uit courses en recreation (hoe dan ook)
//		updaten characters
// 3/ handel:
//		op basis van action_buy_product, action_sell_product, action_buy_building en action_sell_building
//		verwijderen uit character_products (education, concert, video-game en fashion-show)
//		toevoegen aan action_learn en action_relax
//		updaten character_products en character_buildings
// 4/ tijd besteden:
// 5/ contracten sluiten:
// 6/ bederfbare producten, opleidingen en activiteiten verwijderen.


// Geproduceerde opleidingen en activiteiten komen in character_products terecht. Daarin wordt gekeken bij het verkopen.
// Aangekochte opleidingen en activiteiten komen in courses en activities terecht (met leraar of organisator, op basis van seller_id). Daarin wordt gekeken bij het tijd besteden.




//		aankoop invoeren in character_products en character_buildings (behalve education in character_education, en concert, video-game en fashion-show in character_recreation)


// opslagcapaciteit
// * 


Wil je een array willekeurig schudden, gebruik dan de Fisher–Yates shuffle:
for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
}


Verwerken:
1) Arbeidscontracten beheren
* met matching algoritme
2) Huurcontracten beheren
* met matching algoritme (slechts één?)
3) Produceren
* array maken van de gebouwen
* gebouwen willekeurig schudden
* per gebouw produceren wat mogelijk is volgens grondstoffen, uren en geld
* gebouw verwijderen uit array als de grondstoffen of uren op zijn
* array telkens opnieuw overlopen, totdat er niets meer wordt geproduceerd
4) Verhandelen
* met matching algoritme een array maken van transacties
* transacties willekeurig schudden


DROP TABLE invite_actions;
DROP TABLE join_actions;
DROP TABLE found_actions;
DROP TABLE leave_actions;
DROP TABLE enjoy_actions;
DROP TABLE work_actions;
DROP TABLE seek_medical_care_actions;
DROP TABLE eat_actions;
DROP TABLE request_building_actions;
DROP TABLE give_building_actions;
DROP TABLE request_product_actions;
DROP TABLE give_product_actions;
DROP TABLE buy_building_actions;
DROP TABLE sell_building_actions;
DROP TABLE buy_product_actions;
DROP TABLE sell_product_actions;
DROP TABLE boost_actions;
DROP TABLE rent_out_actions;
DROP TABLE evict_actions;
DROP TABLE rent_actions;
DROP TABLE vacate_actions;
DROP TABLE start_actions;
DROP TABLE close_actions;
DROP TABLE recruit_actions;
DROP TABLE dismiss_actions;
DROP TABLE apply_actions;
DROP TABLE resign_actions;
DROP TABLE construct_actions;
DROP TABLE demolish_actions;
DROP TABLE create_character_actions;
DROP TABLE memberships;
DROP TABLE cooperative_states;
DROP TABLE cooperatives;
DROP TABLE rental_agreements;
DROP TABLE self_employment_contracts;
DROP TABLE employment_contracts;
DROP TABLE residences;
DROP TABLE construction_sites;
DROP TABLE building_states;
DROP TABLE buildings;
DROP TABLE products;
DROP TABLE character_states;
DROP TABLE characters;
DROP TABLE world_resources;
DROP TABLE building_types;
DROP TABLE recreation_types;
DROP TABLE product_types;
DROP TABLE turns;
DROP TABLE worlds;
DROP TABLE cron_runs;



CREATE TABLE invitations (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	token CHAR(16) NOT NULL UNIQUE,
	status ENUM('unused', 'used', 'released') NOT NULL DEFAULT 'unused',
	used_at DATETIME,
	released_at DATETIME
);

CREATE TABLE users (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	name VARCHAR(32) NOT NULL UNIQUE,
	hashed_password VARCHAR(255) NOT NULL,
	invitation_id INT UNSIGNED NOT NULL UNIQUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	last_login_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (invitation_id) REFERENCES invitations(id)
);

CREATE TABLE worlds (
	id TINYINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	slug VARCHAR(32) NOT NULL UNIQUE,
	name VARCHAR(32) NOT NULL UNIQUE,
	max_characters INT UNSIGNED NOT NULL,
	tiles INT UNSIGNED NOT NULL,
	current_turn SMALLINT UNSIGNED NOT NULL DEFAULT 1
);

CREATE TABLE turns (
	user_id INT UNSIGNED NOT NULL,
	world_id TINYINT UNSIGNED NOT NULL,
	is_saved BOOLEAN NOT NULL DEFAULT FALSE,
	PRIMARY KEY (user_id, world_id),
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	FOREIGN KEY (world_id) REFERENCES worlds(id)
);

CREATE TABLE product_types (
	id TINYINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	slug VARCHAR(32) NOT NULL UNIQUE,
	name VARCHAR(32) NOT NULL UNIQUE,
	is_tradeable BOOLEAN NOT NULL,
	volume TINYINT UNSIGNED NOT NULL DEFAULT 1
);

CREATE TABLE recreation_types (
    product_type_id TINYINT UNSIGNED PRIMARY KEY,
    FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE building_types (
	id TINYINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	slug VARCHAR(32) NOT NULL UNIQUE,
	name VARCHAR(32) NOT NULL UNIQUE,
	is_constructible BOOLEAN NOT NULL,
	bricks_needed TINYINT UNSIGNED NOT NULL DEFAULT 5,
	job VARCHAR(32) NOT NULL UNIQUE,
	input_id TINYINT UNSIGNED,
	output_id TINYINT UNSIGNED NOT NULL,
	booster_id TINYINT UNSIGNED NOT NULL,
	worn_booster_id TINYINT UNSIGNED,
	input_per_output TINYINT UNSIGNED,
	boosted_working_hours_per_booster TINYINT UNSIGNED NOT NULL,
	max_working_hours TINYINT UNSIGNED NOT NULL,
	base_factor DECIMAL(3,2),
	boost_factor DECIMAL(3,1),
	FOREIGN KEY (input_id) REFERENCES product_types(id),
	FOREIGN KEY (output_id) REFERENCES product_types(id),
	FOREIGN KEY (booster_id) REFERENCES product_types(id),
	FOREIGN KEY (worn_booster_id) REFERENCES product_types(id)
);

CREATE TABLE world_resources (
	world_id TINYINT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	PRIMARY KEY (world_id, product_type_id),
	FOREIGN KEY (world_id) REFERENCES worlds(id),
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE characters (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	user_id INT UNSIGNED NOT NULL,
	world_id TINYINT UNSIGNED NOT NULL,
	first_name VARCHAR(32) NOT NULL,
	last_name VARCHAR(32) NOT NULL,
	UNIQUE (user_id, world_id),
	FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
	FOREIGN KEY (world_id) REFERENCES worlds(id)
);

CREATE UNIQUE INDEX unique_character
ON characters (
	world_id,
	(LOWER(first_name)),
	(LOWER(last_name))
);

CREATE TABLE character_states (
	character_id INT UNSIGNED PRIMARY KEY,
	job_preference_1_id TINYINT UNSIGNED NOT NULL,
	job_preference_2_id TINYINT UNSIGNED NOT NULL,
	job_preference_3_id TINYINT UNSIGNED NOT NULL,
	recreation_preference_id TINYINT UNSIGNED NOT NULL,
	team_id INT UNSIGNED,
	birth_turn SMALLINT UNSIGNED NOT NULL DEFAULT 1,
	health TINYINT UNSIGNED NOT NULL DEFAULT 100,
	life_expectancy TINYINT UNSIGNED NOT NULL DEFAULT 0,
	happiness SMALLINT UNSIGNED NOT NULL DEFAULT 0,
	education SMALLINT UNSIGNED NOT NULL DEFAULT 0,
	balance INT NOT NULL DEFAULT 0,
	tiles INT UNSIGNED NOT NULL DEFAULT 10,
	hours_available TINYINT UNSIGNED NOT NULL DEFAULT 13, -- digitaal.scp.nl/eenweekinkaart2/een-week-in-vogelvlucht/
	food_consumed TINYINT UNSIGNED NOT NULL DEFAULT 0,
	medical_care_consumed TINYINT UNSIGNED NOT NULL DEFAULT 0,
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (job_preference_1_id) REFERENCES building_types(id),
	FOREIGN KEY (job_preference_2_id) REFERENCES building_types(id),
	FOREIGN KEY (job_preference_3_id) REFERENCES building_types(id),
	FOREIGN KEY (recreation_preference_id) REFERENCES recreation_types(product_type_id)
);

CREATE TABLE products (
	owner_id INT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL DEFAULT 0,
	PRIMARY KEY (owner_id, product_type_id),
	FOREIGN KEY (owner_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE buildings (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	owner_id INT UNSIGNED NOT NULL,
	world_id TINYINT UNSIGNED NOT NULL,
	name VARCHAR(32) NOT NULL,
	is_reclaimable BOOLEAN NOT NULL DEFAULT FALSE,
	FOREIGN KEY (owner_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (world_id) REFERENCES worlds(id)
);

CREATE UNIQUE INDEX unique_building
ON buildings (
	world_id,
	(LOWER(name))
);

CREATE TABLE building_states (
	building_id INT UNSIGNED PRIMARY KEY,
	building_type_id TINYINT UNSIGNED NOT NULL,
	boosted_working_hours SMALLINT UNSIGNED NOT NULL DEFAULT 0,
	FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
	FOREIGN KEY (building_type_id) REFERENCES building_types(id)
);

CREATE TABLE construction_sites (
	building_id INT UNSIGNED PRIMARY KEY,
	target_building_type_id TINYINT UNSIGNED NOT NULL,
	bricks_needed TINYINT UNSIGNED NOT NULL,
	bricks_used TINYINT UNSIGNED NOT NULL DEFAULT 0,
	FOREIGN KEY (building_id) REFERENCES building_states(building_id) ON DELETE CASCADE,
	FOREIGN KEY (target_building_type_id) REFERENCES building_types(id)
);

CREATE TABLE residences (
    building_id INT UNSIGNED PRIMARY KEY,
    FOREIGN KEY (building_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE employment_contracts (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	employee_id INT UNSIGNED NOT NULL,
	workplace_id INT UNSIGNED NOT NULL,
	working_hours TINYINT UNSIGNED NOT NULL,
	hourly_wage INT UNSIGNED NOT NULL,
	UNIQUE(employee_id, workplace_id),
	FOREIGN KEY (employee_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (workplace_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE self_employment_contracts (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	workplace_id INT UNSIGNED NOT NULL,
	working_hours TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (workplace_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE rental_agreements (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	tenant_id INT UNSIGNED NOT NULL,
	residence_id INT UNSIGNED NOT NULL,
	daily_rent INT UNSIGNED NOT NULL,
	FOREIGN KEY (tenant_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (residence_id) REFERENCES residences(building_id) ON DELETE CASCADE
);

CREATE TABLE cooperatives (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	founder_id INT UNSIGNED,
	world_id TINYINT UNSIGNED NOT NULL,
	name VARCHAR(32) NOT NULL,
	is_reclaimable BOOLEAN NOT NULL DEFAULT FALSE,
	FOREIGN KEY (founder_id) REFERENCES character_states(character_id) ON DELETE SET NULL,
	FOREIGN KEY (world_id) REFERENCES worlds(id)
);

CREATE UNIQUE INDEX unique_cooperative
ON cooperatives (
	world_id,
	(LOWER(name))
);

CREATE TABLE cooperative_states (
	cooperative_id INT UNSIGNED PRIMARY KEY,
	is_open BOOLEAN NOT NULL,
    capacity SMALLINT UNSIGNED NOT NULL,
	FOREIGN KEY (cooperative_id) REFERENCES cooperatives(id) ON DELETE CASCADE
);

CREATE TABLE memberships (
	member_id INT UNSIGNED PRIMARY KEY,
	cooperative_id INT UNSIGNED NOT NULL,
    FOREIGN KEY (member_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
    FOREIGN KEY (cooperative_id) REFERENCES cooperative_states(cooperative_id) ON DELETE CASCADE
);

CREATE TABLE create_character_actions (
	character_id INT UNSIGNED PRIMARY KEY,
	job_preference_1_id TINYINT UNSIGNED NOT NULL,
	job_preference_2_id TINYINT UNSIGNED NOT NULL,
	job_preference_3_id TINYINT UNSIGNED NOT NULL,
	recreation_preference_id TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (job_preference_1_id) REFERENCES building_types(id),
	FOREIGN KEY (job_preference_2_id) REFERENCES building_types(id),
	FOREIGN KEY (job_preference_3_id) REFERENCES building_types(id),
	FOREIGN KEY (recreation_preference_id) REFERENCES recreation_types(product_type_id)
);

CREATE TABLE demolish_actions (
    building_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
);

CREATE TABLE construct_actions (
	building_id INT UNSIGNED PRIMARY KEY,
	building_type_id TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
	FOREIGN KEY (building_type_id) REFERENCES building_types(id)
);

CREATE TABLE resign_actions (
	employment_contract_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (employment_contract_id) REFERENCES employment_contracts(id) ON DELETE CASCADE
);

CREATE TABLE apply_actions (
	applicant_id INT UNSIGNED NOT NULL,
	job_id TINYINT UNSIGNED NOT NULL,
	working_hours TINYINT UNSIGNED NOT NULL,
	min_hourly_wage INT UNSIGNED NOT NULL,
    PRIMARY KEY (applicant_id, job_id),
	FOREIGN KEY (applicant_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (job_id) REFERENCES building_types(id)
);

CREATE TABLE dismiss_actions (
	employment_contract_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (employment_contract_id) REFERENCES employment_contracts(id) ON DELETE CASCADE
);

CREATE TABLE recruit_actions (
	company_id INT UNSIGNED PRIMARY KEY,
	working_hours TINYINT UNSIGNED NOT NULL,
	max_hourly_wage INT UNSIGNED NOT NULL,
	FOREIGN KEY (company_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE close_actions (
	self_employment_contract_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (self_employment_contract_id) REFERENCES self_employment_contracts(id) ON DELETE CASCADE
);

CREATE TABLE start_actions (
	company_id INT UNSIGNED PRIMARY KEY,
	working_hours TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (company_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE vacate_actions (
	rental_agreement_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (rental_agreement_id) REFERENCES rental_agreements(id) ON DELETE CASCADE
);

CREATE TABLE rent_actions (
	applicant_id INT UNSIGNED PRIMARY KEY,
	capacity TINYINT UNSIGNED NOT NULL,
	max_daily_rent INT UNSIGNED NOT NULL,
	FOREIGN KEY (applicant_id) REFERENCES character_states(character_id) ON DELETE CASCADE
);

CREATE TABLE evict_actions (
	rental_agreement_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (rental_agreement_id) REFERENCES rental_agreements(id) ON DELETE CASCADE
);

CREATE TABLE rent_out_actions (
	residence_id INT UNSIGNED PRIMARY KEY,
	capacity TINYINT UNSIGNED NOT NULL,
	min_daily_rent INT UNSIGNED NOT NULL,
	FOREIGN KEY (residence_id) REFERENCES residences(building_id) ON DELETE CASCADE
);

CREATE TABLE boost_actions (
	company_id INT UNSIGNED PRIMARY KEY,
	quantity INT UNSIGNED NOT NULL,
	FOREIGN KEY (company_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE sell_product_actions (
	seller_id INT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	min_unit_price INT UNSIGNED NOT NULL,
	PRIMARY KEY (seller_id, product_type_id),
	FOREIGN KEY (seller_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE buy_product_actions (
	buyer_id INT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	max_unit_price INT UNSIGNED NOT NULL,
	PRIMARY KEY (buyer_id, product_type_id),
	FOREIGN KEY (buyer_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE sell_building_actions (
	building_id INT UNSIGNED PRIMARY KEY,
	min_price INT UNSIGNED NOT NULL,
	FOREIGN KEY (building_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE buy_building_actions (
	buyer_id INT UNSIGNED NOT NULL,
	building_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	max_unit_price INT UNSIGNED NOT NULL,
	PRIMARY KEY (buyer_id, building_type_id),
	FOREIGN KEY (buyer_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (building_type_id) REFERENCES building_types(id)
);

CREATE TABLE give_product_actions (
	giver_id INT UNSIGNED NOT NULL,
	receiver_id INT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	PRIMARY KEY (giver_id, receiver_id, product_type_id),
	FOREIGN KEY (giver_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (receiver_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE request_product_actions (
	requester_id INT UNSIGNED NOT NULL,
	provider_id INT UNSIGNED NOT NULL,
	product_type_id TINYINT UNSIGNED NOT NULL,
	quantity INT UNSIGNED NOT NULL,
	PRIMARY KEY (requester_id, provider_id, product_type_id),
	FOREIGN KEY (requester_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (provider_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (product_type_id) REFERENCES product_types(id)
);

CREATE TABLE give_building_actions (
	building_id INT UNSIGNED PRIMARY KEY,
	receiver_id INT UNSIGNED NOT NULL,
	FOREIGN KEY (building_id) REFERENCES building_states(building_id) ON DELETE CASCADE,
	FOREIGN KEY (receiver_id) REFERENCES character_states(character_id) ON DELETE CASCADE
);

CREATE TABLE request_building_actions (
	requester_id INT UNSIGNED NOT NULL,
	building_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (requester_id) REFERENCES character_states(character_id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES building_states(building_id) ON DELETE CASCADE
);

CREATE TABLE eat_actions (
	consumer_id INT UNSIGNED PRIMARY KEY,
	quantity INT UNSIGNED NOT NULL,
	FOREIGN KEY (consumer_id) REFERENCES character_states(character_id) ON DELETE CASCADE
);

CREATE TABLE seek_medical_care_actions (
	patient_id INT UNSIGNED PRIMARY KEY,
	quantity INT UNSIGNED NOT NULL,
	FOREIGN KEY (patient_id) REFERENCES character_states(character_id) ON DELETE CASCADE
);

CREATE TABLE work_actions (
	worker_id INT UNSIGNED NOT NULL, 
	company_id INT UNSIGNED NOT NULL, 
	max_hours TINYINT UNSIGNED NOT NULL, 
	PRIMARY KEY (worker_id, company_id), 
	FOREIGN KEY (worker_id) REFERENCES character_states(character_id) ON DELETE CASCADE, 
	FOREIGN KEY (company_id) REFERENCES building_states(building_id) ON DELETE CASCADE 
);

CREATE TABLE enjoy_actions (
	enthusiast_id INT UNSIGNED NOT NULL, 
	recreation_type_id TINYINT UNSIGNED NOT NULL, 
	max_hours INT UNSIGNED NOT NULL, 
	PRIMARY KEY (enthusiast_id, recreation_type_id), 
	FOREIGN KEY (enthusiast_id) REFERENCES character_states(character_id) ON DELETE CASCADE, 
	FOREIGN KEY (recreation_type_id) REFERENCES recreation_types(product_type_id)
);

CREATE TABLE leave_actions (
	member_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (member_id) REFERENCES memberships(member_id) ON DELETE CASCADE
);

CREATE TABLE invite_actions (
    inviter_id INT UNSIGNED NOT NULL,
	invitee_id INT UNSIGNED NOT NULL,
	PRIMARY KEY (inviter_id, invitee_id),
	FOREIGN KEY (inviter_id) REFERENCES memberships(member_id) ON DELETE CASCADE,
	FOREIGN KEY (invitee_id) REFERENCES characters(id) ON DELETE CASCADE -- allow inviting newborns
);

CREATE TABLE join_actions (
    applicant_id INT UNSIGNED PRIMARY KEY,
	cooperative_id INT UNSIGNED,
	FOREIGN KEY (applicant_id) REFERENCES characters(id) ON DELETE CASCADE, -- allow joining as a newborn
	FOREIGN KEY (cooperative_id) REFERENCES cooperative_states(cooperative_id) ON DELETE CASCADE
);

CREATE TABLE found_actions (
    founder_id INT UNSIGNED PRIMARY KEY,
	cooperative_id INT UNSIGNED NOT NULL,
	is_open BOOLEAN NOT NULL,
    capacity SMALLINT UNSIGNED NOT NULL,
	FOREIGN KEY (founder_id) REFERENCES character_states(character_id) ON DELETE CASCADE, -- forbid founding as a newborn
	FOREIGN KEY (cooperative_id) REFERENCES cooperatives(id) ON DELETE CASCADE
);


CREATE TABLE character_experience (
	character_id INT UNSIGNED NOT NULL,
	job_id TINYINT UNSIGNED NOT NULL,
	experience SMALLINT UNSIGNED NOT NULL DEFAULT 0,
	PRIMARY KEY (character_id, job_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (job_id) REFERENCES building_types(id)
);





-- temporary
/*CREATE TABLE action_customize (
	character_id INT UNSIGNED PRIMARY KEY,
	first_name VARCHAR(32) NOT NULL,
	last_name VARCHAR(32) NOT NULL,
	job_preference_1_id TINYINT UNSIGNED NOT NULL,
	job_preference_2_id TINYINT UNSIGNED NOT NULL,
	job_preference_3_id TINYINT UNSIGNED NOT NULL,
	recreation_preference_id TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (job_preference_1_id) REFERENCES buildings(id),
	FOREIGN KEY (job_preference_2_id) REFERENCES buildings(id),
	FOREIGN KEY (job_preference_3_id) REFERENCES buildings(id),
	FOREIGN KEY (recreation_preference_id) REFERENCES recreations(product_id)
);

CREATE TABLE action_demolish (
    character_building_id INT UNSIGNED PRIMARY KEY,
	FOREIGN KEY (character_building_id) REFERENCES character_buildings(id) ON DELETE CASCADE
);

CREATE TABLE action_construct (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	world_id TINYINT UNSIGNED NOT NULL,
	character_id INT UNSIGNED NOT NULL,
	building_id TINYINT UNSIGNED NOT NULL,
	name VARCHAR(32) NOT NULL,
	size TINYINT UNSIGNED NOT NULL,
	FOREIGN KEY (world_id) REFERENCES worlds(id) ON DELETE CASCADE,
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);*/











CREATE TABLE cron_runs (
	id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
	started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	finished_at DATETIME,
	status ENUM('running', 'success', 'failed') NOT NULL DEFAULT 'running',
	error_message VARCHAR(255)
);


INSERT INTO invitations
(token			   ) VALUES
('ABCD1234EFGH5678'),
('IJKL1234MNOP5678');

INSERT INTO worlds
(name,                   slug,   max_characters, tiles) VALUES
('Belofte maakt schuld', 'debt', 3,              10),
('Zo zuiver als goud',   'gold', 3,              10),
('De tijd brengt raad',  'time', 3,              10);

INSERT INTO product_types 
(slug,               name,                 is_tradeable, volume) VALUES
('food',             'Voedsel',            true,         1), -- id = 1
('medical-care',     'Medische zorg',      true,         1), -- id = 2
('domestic-help',    'Huishoudhulp',       true,         1), -- id = 3
('education',        'Onderwijs',          true,         1), -- id = 4
('order-processing', 'Orderverwerking',    true,         1), -- id = 5
('procedures',       'Procedures',         true,         1), -- id = 6
('energy',           'Energie',            true,         1), -- id = 7
('information',      'Informatie',         true,         1), -- id = 8
('concert',          'Concert',            true,         1), -- id = 9
('video-game',       'Videospel',          true,         1), -- id = 10
('fashion-show',     'Modeshow',           true,         1), -- id = 11
('infrastructure',   'Infrastructuur',     true,         1), -- id = 12
('trash',            'Vuilnis',            true,         1), -- id = 13
('raw-materials',    'Grondstoffen',       true,         1), -- id = 14
('tools',            'Gereedschap',        true,         1), -- id = 15
('machines',         'Machines',           true,         1), -- id = 16
('intermediates',    'Halffabricaten',     true,         1), -- id = 17
('instruments',      'Muziekinstrumenten', true,         1), -- id = 18
('electronics',      'Elektronica',        true,         1), -- id = 19
('clothing',         'Kleding',            true,         1), -- id = 20
('bricks',           'Bakstenen',          false,        1), -- id = 21
('ores',             'Ertsen',             true,         1), -- id = 22
('litter',           'Zwerfvuil',          true,         1); -- id = 23

-- tradeable_products?

INSERT INTO recreation_types
(product_type_id) VALUES
(9),  -- Concert
(10), -- Videospel
(11); -- Modeshow

INSERT INTO building_types
(slug,                  name,                  is_constructible, job,                     input_id, output_id, booster_id, worn_booster_id, input_per_output, boosted_working_hours_per_booster, max_working_hours, base_factor,  boost_factor) VALUES
('farm',                'Boerderij',           true,             'Landbouwer',            NULL,      1,        16,         23,              NULL,             5,                                 40,                0.80,         4), -- x → Voedsel (Machines)
('hospital',            'Ziekenhuis',          true,             'Verpleegkundige',       NULL,      2,        15,         23,              NULL,             5,                                 40,                5.00,         4), -- x → Medische zorg (Gereedschap)
('house',               'Woning',              true,             'Schoonmaker',           NULL,      3,        15,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Huishoudhulp (Gereedschap)
('school',              'School',              true,             'Leraar',                NULL,      4,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Onderwijs (Informatie)
('warehouse',           'Magazijn',            true,             'Logistiek medewerker',  NULL,      5,        16,         23,              NULL,             5,                                 40,                1,            4), -- x → Orderverwerking (Machines)
('quality-lab',         'Kwaliteitslab',       true,             'Kwaliteitsingenieur',   NULL,      6,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Procedures (Informatie)
('wind-park',           'Windmolenpark',       true,             'Windmolenoperator',     NULL,      7,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Energie (Informatie)
('research-center',     'Onderzoekscentrum',   true,             'Onderzoeker',           NULL,      8,        15,         23,              NULL,             5,                                 40,                1,            4), -- x → Informatie (Gereedschap)
('concert-hall',        'Concertzaal',         true,             'Muzikant',              NULL,      9,        18,         23,              NULL,             5,                                 40,                1,            4), -- x → Concert (Muziekinstrumenten)
('game-studio',         'Spelstudio',          true,             'Spelontwikkelaar',      NULL,     10,        19,         23,              NULL,             5,                                 40,                1,            4), -- x → Videospel (Elektronica)
('fashion-hall',        'Modezaal',            true,             'Modeshoworganisator',   NULL,     11,        20,         23,              NULL,             5,                                 40,                1,            4), -- x → Modeshow (Kleding)
('maintenance-depot',   'Onderhoudsdepot',     true,             'Onderhoudsmedewerker',  14,       12,         6,         NULL,            1,                5,                                 40,                1,            4), -- x → Infrastructuur (Procedures)
('waste-center',        'Vuilniscentrale',     true,             'Vuilnisophaler',        23,       13,        16,         23,              1,                5,                                 40,                1,            4), -- Zwerfvuil → Vuilnis (Machines)
('mine',                'Mijn',                true,             'Mijnwerker',            22,       14,         7,         NULL,            1,                5,                                 40,                1,            4), -- Ertsen → Grondstoffen (Energie)
('tool-factory',        'Gereedschapsfabriek', true,             'Gereedschapsfabrikant', 14,       15,         7,         NULL,            1,                5,                                 40,                1,            4), -- Grondstoffen → Gereedschap (Energie)
('machine-factory',     'Machinefabriek',      true,             'Machinebouwer',         14,       16,        15,         23,              1,                5,                                 40,                1,            4), -- Grondstoffen → Machines (Gereedschap)
('processing-plant',    'Verwerkingsfabriek',  true,             'Procesoperator',        14,       17,        16,         23,              1,                5,                                 40,                1,            4), -- Grondstoffen → Halffabricaten (Machines)
('instrument-workshop', 'Instrumentenatelier', true,             'Instrumentmaker',       17,       18,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Muziekinstrumenten (Procedures)
('electronics-factory', 'Elektronicafabriek',  true,             'Elektronicaproducent',  17,       19,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Elektronica (Procedures)
('clothing-factory',    'Kledingfabriek',      true,             'Kledingproducent',      17,       20,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Kleding (Procedures)
('construction-site',   'Bouwwerf',            false,            'Bouwvakker',            14,       21,         7,         NULL,            1,                5,                                 40,                1,            4), -- Grondstoffen → Bakstenen (Energie)
('recycling-center',    'Recyclagecentrum',    true,             'Recycler',              13,       14,         7,         NULL,            1,                5,                                 40,                1,            4); -- Vuilnis → Grondstoffen (Energie)

INSERT INTO world_resources
(world_id, product_type_id, quantity) VALUES
(1,        12,              100), -- Infrastructuur
(1,        21,              100), -- Ertsen
(1,        22,                0), -- Zwerfvuil
(2,        12,              100), -- Infrastructuur
(2,        21,              100), -- Ertsen
(2,        22,                0), -- Zwerfvuil
(3,        12,              100), -- Infrastructuur
(3,        21,              100), -- Ertsen
(3,        22,                0); -- Zwerfvuil









INSERT INTO character_buildings
(character_id, world_id, name                ) VALUES
(1,            1,        'De Appelgaard'     ),
(1,            1,        'Kwaliteitskompas'  ),
(1,            1,        'Innovatiehub'      ),
(2,            1,        'Mobipark'          ),
(2,            1,        'De Stemmige Snaren');

INSERT INTO character_building_states
(character_building_id,  building_id, size, boosted_working_hours) VALUES
(1,                       1,          1,    0),
(2,                       6,          1,    0),
(3,                       8,          2,    0),
(4,                      12,          1,    0),
(5,                      18,          1,    0);

INSERT INTO character_buildings
(character_id, world_id, name                ) VALUES
(1,            1,        'De Appelgaard'     ),
(1,            1,        'Kwaliteitskompas'  ),
(1,            1,        'Innovatiehub'      ),
(2,            1,        'Mobipark'          ),
(2,            1,        'De Stemmige Snaren');








INSERT INTO characters
(world_id) VALUES
(1),
(1),
(1),
(2),
(2),
(2),
(3),
(3),
(3);

INSERT INTO character_products
(character_id, product_id, quantity) VALUES
(1,             1,        6),
(1,             6,        2),
(2,             8,        1),
(2,            12,        3),
(3,            18,        5);

INSERT INTO character_buildings
(world_id, character_id, building_id, name,                 size_factor, boosted_working_hours) VALUES
(1,        1,             1,          'De Appelgaard',      1,           0),
(1,        1,             6,          'Kwaliteitskompas',   1,           0),
(1,        1,             8,          'Innovatiehub',       2,           0),
(1,        2,            12,          'Mobipark',           1,           0),
(1,        2,            18,          'De Stemmige Snaren', 1,           0);






CREATE TABLE residences (
	character_id INT UNSIGNED PRIMARY KEY,
	residence_id INT UNSIGNED,
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (residence_id) REFERENCES character_buildings(id) ON DELETE SET NULL
);




CREATE TABLE courses (
	id INT PRIMARY KEY AUTO_INCREMENT,
	teacher_id INT NOT NULL,
	student_id INT NOT NULL,
	hours INT NOT NULL,
	FOREIGN KEY (teacher_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (student_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (job_id) REFERENCES jobs(id)
);







CREATE TABLE product_buy_orders (
	character_id INT NOT NULL,
	product_id INT NOT NULL,
	demand INT NOT NULL,
	max_unit_price INT NOT NULL,
	PRIMARY KEY (character_id, product_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE product_sell_orders (
	character_id INT NOT NULL,
	product_id INT NOT NULL,
	supply INT NOT NULL,
	min_unit_price INT NOT NULL,
	PRIMARY KEY (character_id, product_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE product_transactions (
	buyer_id INT NOT NULL,
	seller_id INT NOT NULL,
	product_id INT NOT NULL,
	quantity INT NOT NULL,
	price INT NOT NULL,
	PRIMARY KEY (buyer_id, seller_id, product_id),
	FOREIGN KEY (buyer_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (seller_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE building_buy_orders (
	character_id INT NOT NULL,
	building_id INT NOT NULL,
	demand INT NOT NULL,
	max_unit_price INT NOT NULL,
	PRIMARY KEY (character_id, building_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);

CREATE TABLE building_sell_orders (
	character_id INT NOT NULL,
	building_id INT NOT NULL,
	supply INT NOT NULL,
	min_unit_price INT NOT NULL,
	PRIMARY KEY (character_id, building_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);

CREATE TABLE building_transactions (
	buyer_id INT NOT NULL,
	seller_id INT NOT NULL,
	building_id INT NOT NULL,
	quantity INT NOT NULL,
	price INT NOT NULL,
	PRIMARY KEY (buyer_id, seller_id, building_id),
	FOREIGN KEY (buyer_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (seller_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);



CREATE TABLE job_hours (
	employee_id INT NOT NULL,
	contract_id INT NOT NULL,
	hours INT NOT NULL,
	PRIMARY KEY (employee_id, contract_id),
	FOREIGN KEY (employee_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (contract_id) REFERENCES job_contracts(id)
);

CREATE TABLE course_hours (
	student_id INT NOT NULL,
	course_id INT NOT NULL,
	hours INT NOT NULL,
	PRIMARY KEY (student_id, contract_id),
	FOREIGN KEY (student_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE activity_hours (
	participant_id INT NOT NULL,
	activity_id INT NOT NULL,
	hours INT NOT NULL,
	PRIMARY KEY (participant_id, contract_id),
	FOREIGN KEY (participant_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (activity_id) REFERENCES activities(id)
);




CREATE TABLE vacancies (
	character_id INT NOT NULL,
	building_id INT NOT NULL,
	hours INT NOT NULL,
	min_education INT NOT NULL,
	min_experience INT NOT NULL,
	max_hourly_wage INT NOT NULL,
	PRIMARY KEY (character_id, building_id, min_education, min_experience),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);

CREATE TABLE applications (
	character_id INT NOT NULL,
	building_id INT NOT NULL,
	hours INT NOT NULL,
	min_hourly_wage INT NOT NULL,
	PRIMARY KEY (character_id, building_id),
	FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
	FOREIGN KEY (building_id) REFERENCES buildings(id)
);








INSERT INTO contracts
(employee_id, workplace_id, working_hours, hourly_wage) VALUES
(1,           1,            3,             500),
(1,           2,            2,             400);






INSERT INTO jobs
(slug,                     type,                    input_id, output_id, booster_id, worn_booster_id, input_per_output, boosted_working_hours_per_booster, max_working_hours, base_factor,  boost_factor) VALUES
('farmer',                 'Landbouwer',            NULL,      1,        16,         22,              NULL,             5,                                 40,                0.80,         4), -- x → Voedsel (Machines)
('nurse',                  'Verpleegkundige',       NULL,      2,        15,         22,              NULL,             5,                                 40,                5.00,         4), -- x → Medische zorg (Gereedschap)
('cleaner',                'Schoonmaker',           NULL,      3,        15,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Huishoudhulp (Gereedschap)
('teacher',                'Leraar',                NULL,      4,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Onderwijs (Informatie)
('logistics-worker',       'Logistiek medewerker',  NULL,      5,        16,         22,              NULL,             5,                                 40,                1,            4), -- x → Orderverwerking (Machines)
('quality-engineer',       'Kwaliteitsingenieur',   NULL,      6,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Procedures (Informatie)
('wind-turbine-operator',  'Windmolenoperator',     NULL,      7,         8,         NULL,            NULL,             5,                                 40,                1,            4), -- x → Energie (Informatie)
('researcher',             'Onderzoeker',           NULL,      8,        15,         22,              NULL,             5,                                 40,                1,            4), -- x → Informatie (Gereedschap)
('musician',               'Muzikant',              NULL,      9,        18,         22,              NULL,             5,                                 40,                1,            4), -- x → Concert (Muziekinstrumenten)
('game-developer',         'Spelontwikkelaar',      NULL,     10,        19,         22,              NULL,             5,                                 40,                1,            4), -- x → Videospel (Elektronica)
('fashion-show-organizer', 'Modeshoworganisator',   NULL,     11,        20,         22,              NULL,             5,                                 40,                1,            4), -- x → Modeshow (Kleding)
('maintenance-worker',     'Onderhoudsmedewerker',  14,       12,         6,         NULL,            1,                5,                                 40,                1,            4), -- x → Infrastructuur (Procedures)
('garbage-collector',      'Vuilnisophaler',        22,       13,        16,         22,              1,                5,                                 40,                1,            4), -- Zwerfvuil → Vuilnis (Machines)
('miner',                  'Mijnwerker',            21,       14,         7,         NULL,            1,                5,                                 40,                1,            4), -- Ertsen → Grondstoffen (Energie)
('toolmaker',              'Gereedschapsfabrikant', 14,       15,         7,         NULL,            1,                5,                                 40,                1,            4), -- Grondstoffen → Gereedschap (Energie)
('machine-builder',        'Machinebouwer',         14,       16,        15,         22,              1,                5,                                 40,                1,            4), -- Grondstoffen → Machines (Gereedschap)
('process-operator',       'Procesoperator',        14,       17,        16,         22,              1,                5,                                 40,                1,            4), -- Grondstoffen → Halffabricaten (Machines)
('instrument-maker',       'Instrumentmaker',       17,       18,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Muziekinstrumenten (Procedures)
('electronics-producer',   'Elektronicaproducent',  17,       19,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Elektronica (Procedures)
('clothing-producer',      'Kledingproducent',      17,       20,         6,         NULL,            1,                5,                                 40,                1,            4), -- Halffabricaten → Kleding (Procedures)
('recycler',               'Recycler',              13,       14,         7,         NULL,            1,                5,                                 40,                1,            4); -- Vuilnis → Grondstoffen (Energie)

INSERT INTO buildings
(slug,                  type,                  tile_size, job_id) VALUES
('farm',                'Boerderij',           1,          1),
('hospital',            'Ziekenhuis',          1,          2),
('house',               'Woning',              1,          3),
('school',              'School',              1,          4),
('warehouse',           'Magazijn',            1,          5),
('quality-lab',         'Kwaliteitslab',       1,          6),
('wind-park',           'Windmolenpark',       1,          7),
('research-center',     'Onderzoekscentrum',   1,          8),
('concert-hall',        'Concertzaal',         1,          9),
('game-studio',         'Spelstudio',          1,         10),
('fashion-hall',        'Modezaal',            1,         11),
('maintenance-depot',   'Onderhoudsdepot',     1,         12),
('waste-center',        'Vuilniscentrale',     1,         13),
('mine',                'Mijn',                1,         14),
('tool-factory',        'Gereedschapsfabriek', 1,         15),
('machine-factory',     'Machinefabriek',      1,         16),
('processing-plant',    'Verwerkingsfabriek',  1,         17),
('instrument-workshop', 'Instrumentenatelier', 1,         18),
('electronics-factory', 'Elektronicafabriek',  1,         19),
('clothing-factory',    'Kledingfabriek',      1,         20),
('recycling-center',    'Recyclagecentrum',    1,         21);




/*Dus het gecombineerde effect van boost, ervaring en opleiding moet x30 zijn.

Dat is realistisch verdeeld als:

Factor	Waarde	Toelichting
BF_landbouwer	3–5	Machines geven een boost van 3 tot 5× productiviteit (denk: handarbeid → tractor)
EF_landbouwer	1–2.5	Door ervaring – exponentieel stijgend met afvlakking
OF (opleiding)	2–3	Opleiding verhoogt output aanzienlijk

Bijvoorbeeld: BF = 3.5, EF = 2.0, OF = 4.3 ⇒ 3.5 × 2.0 × 4.3 ≈ 30.1*/

/*SELECT * FROM item_buy_orders
WHERE item_id = ?
ORDER BY max_price_per_unit DESC;

SELECT * FROM item_sell_orders
WHERE item_id = ?
ORDER BY min_price_per_unit ASC;

CREATE INDEX idx_buy_orders_price ON item_buy_orders(item_id, max_price_per_unit DESC);
CREATE INDEX idx_sell_orders_price ON item_sell_orders(item_id, min_price_per_unit ASC);

In the matching algorithm, the payable demand must be used. For example, if character A wants to buy 10 instances of item X at a maximum */
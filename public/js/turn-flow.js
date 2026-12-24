import { turn } from '/js/turn.js';

//===============================================================================================//

// Turn phase
turn.phase = {

	...turn.phase,

	disabled: true,
	
	async initialize() {
		if (turn.currentPhaseIndex === this.index) {
			await this.reset();
		}
		
		this.addElements();
		this.load();
		this.show();
	},

	addElements() {
		// Edit turn controls
		const confirmButton = createButton({ 
			btnClass: 'btn--primary', 
			btnText: 'Bevestigen', 
			type: 'submit'
		});
		
		const saveButton = createButton({ 
			btnClass: 'btn--primary', 
			btnText: 'Verzenden', 
			type: 'submit'
		});
		
		const editButton = createButton({ 
			btnClass: 'btn--primary', 
			btnText: 'Bewerken', 
			onClick: () => this.handleEdit()
		});

		// Navigate turn controls
		const nextButton = createButton({ 
			btnClass: 'btn--navigation', 
			btnText: 'Volgende →', 
			onClick: () => turn.handleNext()
		});
		
		const previousButton = createButton({ 
			btnClass: 'btn--navigation', 
			btnText: '← Vorige', 
			onClick: () => turn.handlePrevious()
		});
		
		const cancelButton = createButton({ 
			btnClass: 'btn--navigation', 
			btnText: '↑ Annuleren', 
			onClick: () => turn.handleCancel()
		});
		
		// Edit warning
		const cancelEditButton = createButton({ 
			btnClass: 'btn--modal-cancel', 
			btnText: 'Annuleren'
		});
		cancelEditButton.setAttribute('data-bs-dismiss', 'modal');

		const proceedEditButton = createButton({
			btnClass: 'btn--modal-ok',
			btnText: 'Bewerken',
			onClick: () => this.handleProceedEdit()
		});
		
		const editWarningDiv = createModalDiv({ 
			titleText: 'Waarschuwing',
			icon: '⚠️',
			messageText: 'Alle volgende fasen worden gewist, als u deze fase bewerkt.',
			footerButtons: [ cancelEditButton, proceedEditButton ]
		});
		
		// Network error
		const closeNetworkErrorButton = createButton({
			btnClass: 'btn--modal-ok',
			btnText: 'OK',
			onClick: () => turn.handleUnexpectedNetworkError()
		});
		
		const unexpectedErrorDiv = createModalDiv({ 
			titleText: 'Foutmelding',
			icon: '❌',
			messageText: 'De aanvraag kon niet worden verwerkt.',
			footerButtons: [ closeNetworkErrorButton ]
		});
		
		// Layout
		const editDiv = document.createElement('div');
		editDiv.classList.add('mt-lg', 'stack');
		editDiv.append(
			confirmButton, 
			saveButton, 
			editButton
		);
		
		const navigateDiv = document.createElement('div');
		navigateDiv.classList.add('stack');
		navigateDiv.append(
			nextButton,
			previousButton,
			cancelButton
		);
		
		const phaseForm = document.getElementById('phase-form');
		phaseForm.append(
			editDiv,
			document.createElement('hr'),
			navigateDiv
		);
		phaseForm.after(
			editWarningDiv,
			unexpectedErrorDiv
		);
		phaseForm.addEventListener('submit', (event) => {
			event.preventDefault();

			if (event.submitter === confirmButton)
				this.handleConfirm();
			else if (event.submitter === saveButton)
				turn.handleSave();
		});
		
		// Cache
		this.elements = {
			confirmButton,
			saveButton,
			editButton,
			nextButton,
			previousButton,
			cancelButton,
			phaseForm,
			editWarningDiv,
			unexpectedErrorDiv
		};
	},

	populateSelect({ select,
					 itemType,
					 items }) {
		select.innerHTML = '';
		
		const emptyOption = document.createElement('option');
		emptyOption.value = '';
		emptyOption.textContent = `— kies een ${itemType} —`;
		emptyOption.disabled = true;
		emptyOption.selected = true;
		emptyOption.hidden = true;
		select.appendChild(emptyOption);

		items.forEach((item) => {
			const option = document.createElement('option');
			option.value = item.id;
			option.textContent = item.name;
			select.appendChild(option);
		});
	},

	show() {
		const isFirstPhase = (this.index === 0);
		const isLastPhase = (this.index === turn.phaseURLs.length - 1);
		const isCurrentPhase = (this.index === turn.currentPhaseIndex);	
		
		this.elements.confirmButton.classList.toggle('d-none', !isCurrentPhase || isLastPhase);
		this.elements.editButton.classList.toggle('d-none', isCurrentPhase);
		this.elements.saveButton.classList.toggle('d-none', !isLastPhase);
		this.elements.nextButton.classList.toggle('d-none', isCurrentPhase || isLastPhase);
		this.elements.previousButton.classList.toggle('d-none', isFirstPhase);
		
		this.disabled = !isCurrentPhase;
		
		this.updateUI();
		this.elements.phaseForm.classList.remove('d-none');
	},

	async handleEdit() {
		const isLastPhase = (this.index === turn.phaseURLs.length - 1);
		
		if (isLastPhase) {
			proceedEdit();
			return;
		}
		
		const modal = bootstrap.Modal.getOrCreateInstance(this.elements.editWarningDiv);
		modal.show();
	},

	async handleProceedEdit() {
		const modal = bootstrap.Modal.getOrCreateInstance(this.elements.editWarningDiv);
		modal.hide();
		
		proceedEdit();
	},

	async handleConfirm() {
		const ok = await this.confirm();

		if (!ok)
			return;
		
		this.save();
		turn.storage.save({ key: 'currentPhaseIndex', value: this.index + 1 });

		turn.handleNext();
	}
}

// Turn
turn.handleLoad = async function() {
	this.isActive = this.storage.load('isActive');
		
	if (this.isActive) {
		this.expiresAt = this.storage.load('expiresAt');
		
		if (Date.now() < this.expiresAt) {
			// The user is already editing the turn in this browser
			this.phaseURLs = this.storage.load('phaseURLs');
			this.currentPhaseIndex = this.storage.load('currentPhaseIndex');
			
			const targetIndex = turn.currentPhaseIndex < turn.phaseURLs.length
				? turn.currentPhaseIndex	// Not all phases are confirmed
				: 0; 						// All phases are confirmed
			
			location.replace(turn.phaseURLs[targetIndex].url);
			return;
		}
	}

	const json = await this.fetchJson({ url: '/game/world/turn/load' });
	
	if (json === null)
		return;
	
	if (json.error)
		return; // this should never happen
	
	const type = json.turn.type;
	const constants = json.turn.constants;
	const character = json.turn.character;
	const phaseActions = json.turn.phaseActions;
	const phaseURLs = json.turn.phaseURLs;
	const isSaved = json.turn.isSaved;
	const expiresAt = json.turn.expiresAt;
	
	const currentPhaseIndex = isSaved ? phaseURLs.length : 0;
	
	this.storage.save({ key: 'type', value: type });
	this.storage.saveNamespace({ namespace: 'constants', object: constants });
	this.storage.saveNamespace({ namespace: 'character', object: character });
	this.storage.saveNamespace({ namespace: 'phaseActions', object: phaseActions });
	this.storage.save({ key: 'phaseURLs', value: phaseURLs });
	this.storage.save({ key: 'currentPhaseIndex', value: currentPhaseIndex });
	this.storage.save({ key: 'isActive', value: true });
	this.storage.save({ key: 'expiresAt', value: expiresAt });

	location.replace(phaseURLs[0].url);
}

turn.handleSave = async function() {
	const ok = await this.phase.confirm();

	if (!ok)
		return;
	
	this.phase.save();
	this.storage.save({ key: 'currentPhaseIndex', value: this.phase.index + 1 });
	
	const phaseActions = this.storage.loadNamespace('phaseActions');
	
	const json = await turn.fetchJson({
		url: '/game/world/turn/save', 
		body: { phaseActions }
	});
	
	if (json === null)
		return;
	
	if (json.error)
		return; // this should never happen
	
	this.storage.removeAll();
	
	location.assign('/game/world/menu');
}

turn.handleCancel = async function() {	
	const json = await turn.fetchJson({ 
		url: '/game/world/turn/cancel',
		body: {}			
	});
	
	if (json === null)
		return;
	
	if (json.error)
		return; // this should never happen
	
	this.storage.removeAll();
	
	location.assign('/game/world/menu');
}

turn.handleNext = function() {
	location.assign(this.phaseURLs[this.phase.index + 1].url);
}

turn.handlePrevious = function() {
	location.assign(this.phaseURLs[this.phase.index - 1].url);
}

turn.fetchJson = async function({ url, 
								  body = null }) {
    let res;
	let json;
	
	try {
		res = await fetch(url, {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				...(body !== null && {
					'Content-Type': 'application/json'
				})
			},
			...(body !== null && {
				body: JSON.stringify(body)
			})
		});
		
		const text = await res.text();
		json = text ? JSON.parse(text) : {};
	} catch (err) {
		this.showUnexpectedError();
		return null;
	}
	
	if (json.redirect) {
		location.assign(json.redirect);
		return null;
	}
	
	if (!res.ok && !json.error) {
		this.showUnexpectedError(); // this should never happen
		return null;
	}
	
    return json;
}

turn.showUnexpectedError = function() {	
	const modal = bootstrap.Modal.getOrCreateInstance(this.phase.elements.unexpectedErrorDiv);
	modal.show();
}

turn.handleUnexpectedNetworkError = function() {
	const modal = bootstrap.Modal.getOrCreateInstance(this.phase.elements.unexpectedErrorDiv);
	modal.hide();
}

// Helper functions
function proceedEdit() {
	turn.storage.save('currentPhaseIndex', turn.phase.index);
	turn.currentPhaseIndex = turn.phase.index;
	
	turn.phase.show();
}

function createButton({ btnClass,
						btnText = null,
						type = 'button',
						onClick = null }) {
	const btn = document.createElement('button');
	
	btn.classList.add('btn', btnClass);
	btn.type = type;
	
	if (btnText) {
		const span = document.createElement('span');
		span.classList.add('btn-front');
		span.textContent = btnText;
		btn.append(span);
	}
	
	if (onClick) 
		btn.addEventListener('click', onClick);
	
	return btn;
}

function createModalDiv({ titleText,
					      icon,
					      messageText,
					      footerButtons }) {
	const modalDiv = document.createElement('div');
	modalDiv.classList.add('modal', 'fade');
	modalDiv.tabIndex = -1;
	modalDiv.setAttribute('role', 'dialog');
	modalDiv.setAttribute('aria-hidden', 'true');

	const dialogDiv = document.createElement('div');
	dialogDiv.classList.add('modal-dialog');

	const contentDiv = document.createElement('div');
	contentDiv.classList.add('modal-content');

	const headerDiv = document.createElement('div');
	headerDiv.classList.add('modal-header');

	const title = document.createElement('h2');
	title.classList.add('modal-title');
	title.textContent = titleText;

	const closeButton = createButton({
		btnClass: 'btn-close'
	});
	closeButton.setAttribute('data-bs-dismiss', 'modal');
	closeButton.setAttribute('aria-label', 'Sluiten');

	const bodyDiv = document.createElement('div');
	bodyDiv.classList.add('modal-body', 'modal-body--alert');

	const iconDiv = document.createElement('div');
	iconDiv.classList.add('modal-icon');
	iconDiv.textContent = icon;

	const message = document.createElement('p');
	message.classList.add('modal-message');
	message.textContent = messageText;

	const footerDiv = document.createElement('div');
	footerDiv.classList.add('modal-footer');
	footerDiv.append(...footerButtons);

	headerDiv.append(title, closeButton);
	bodyDiv.append(iconDiv, message);
	contentDiv.append(headerDiv, bodyDiv, footerDiv);
	dialogDiv.appendChild(contentDiv);
	modalDiv.appendChild(dialogDiv);

	return modalDiv;
}

//===============================================================================================//

export { turn };
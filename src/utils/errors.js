export class BadRequestError extends Error {
	constructor(message) {
		super(message);
		
		this.name = 'BadRequestError';
		this.status = 400;
	}
}

export class BusinessError extends Error {
	constructor({ status, code, message }) {
		super(message);
		
		this.name = 'BusinessError';
		this.code = code;
		this.status = status;
	}
}
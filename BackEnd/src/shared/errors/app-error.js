export class AppError extends Error {
  constructor(message, { statusCode = 500, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = statusCode < 500 || statusCode === 501;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class NotImplementedError extends AppError {
  constructor(feature) {
    super(`${feature} is not implemented yet.`, {
      statusCode: 501,
      code: 'NOT_IMPLEMENTED',
    });
  }
}


import { logger } from '../config/logger.js';

export function errorHandler(error, req, res, _next) {
  if (res.headersSent) {
    return;
  }

  let statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  let message = error.isOperational ? error.message : 'Internal server error';
  let errors = error.details ?? [];

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON request body';
    errors = [];
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body exceeds the allowed size';
    errors = [];
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation error';
    errors = Object.values(error.errors).map((issue) => ({
      path: issue.path,
      message: issue.message,
      code: 'INVALID_VALUE',
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
    errors = [{ path: error.path, message: error.message, code: 'INVALID_ID' }];
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A resource with the same unique value already exists';
    errors = [];
  } else if (error.name === 'MulterError') {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded file exceeds the allowed size'
      : 'Invalid file upload';
    errors = [{ code: error.code, message: error.message }];
  }

  if (statusCode >= 500) {
    logger.error({
      errorName: error.name,
      errorCode: error.code,
      method: req.method,
      path: req.originalUrl,
    }, 'Request failed');
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}


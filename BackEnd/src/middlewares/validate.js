import { AppError } from '../shared/errors/app-error.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
        code: issue.code,
      }));
      return next(new AppError('Validation error', {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        details: errors,
      }));
    }

    req.body = result.data.body ?? req.body;
    req.validated = result.data;
    return next();
  };
}


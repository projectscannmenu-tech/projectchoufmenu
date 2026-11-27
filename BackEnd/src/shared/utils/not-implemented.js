import { NotImplementedError } from '../errors/app-error.js';

export const notImplemented = (feature) => (_req, _res, next) =>
  next(new NotImplementedError(feature));


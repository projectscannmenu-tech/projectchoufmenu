import { AppError } from '../shared/errors/app-error.js';
import { establishmentsRepository } from '../modules/establishments/establishments.repository.js';
import { UserRole } from '../shared/constants/roles.js';
import { asyncHandler } from '../shared/utils/async-handler.js';

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    console.log('AUTHORIZATION DEBUG:', {
      userId: req.user?.id,
      role: req.user?.role,
      allowedRoles,
    });
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('You are not allowed to perform this action', {
        statusCode: 403,
        code: 'FORBIDDEN',
      }));
    }
    return next();
  };
}

export function authorizeEstablishmentAccess(paramName = 'establishmentId') {
  return asyncHandler(async (req, _res, next) => {
    const establishmentId = req.params[paramName];
    const establishment = await establishmentsRepository.findById(establishmentId);

    if (!establishment) {
      throw new AppError('Establishment not found', { statusCode: 404, code: 'NOT_FOUND' });
    }

    const isAdmin = req.user.role === UserRole.ADMIN;
    const isManager = req.user.role === UserRole.MANAGER
      && establishment.managerId.toString() === req.user.id;
    const isWaiter = req.user.role === UserRole.WAITER
      && req.user.establishmentId?.toString() === establishment.id;

    if (!isAdmin && !isManager && !isWaiter) {
      throw new AppError('You are not allowed to access this establishment', {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }

    req.establishment = establishment;
    return next();
  });
}


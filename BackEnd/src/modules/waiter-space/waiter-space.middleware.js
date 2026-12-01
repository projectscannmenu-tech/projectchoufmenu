import { AppError } from '../../shared/errors/app-error.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { SubscriptionStatus } from '../../shared/constants/statuses.js';
import { establishmentsRepository } from '../establishments/establishments.repository.js';
import { subscriptionsRepository } from '../subscriptions/subscriptions.repository.js';
function extractEstablishmentId(user) {
  // Le cahier des charges parle d'un tableau, le login renvoie une string : on gère les deux
  const raw = Array.isArray(user.establishmentId) ? user.establishmentId[0] : user.establishmentId;
  return raw ? String(raw._id ?? raw) : null;
}

export const resolveWaiterEstablishment = asyncHandler(async (req, _res, next) => {
  const establishmentId = extractEstablishmentId(req.user);
  if (!establishmentId) {
    throw new AppError('No establishment is assigned to this account', {
      statusCode: 403,
      code: 'NO_ESTABLISHMENT',
    });
  }

  const establishment = await establishmentsRepository.findById(establishmentId);
  if (!establishment) {
    throw new AppError('Establishment not found', { statusCode: 404, code: 'NOT_FOUND' });
  }

  const subscription = await subscriptionsRepository.findCurrentForEstablishment(establishmentId);
  if (!subscription || subscription.status !== SubscriptionStatus.ACTIVE) {
    throw new AppError('An active subscription is required for this feature', {
      statusCode: 403,
      code: 'SUBSCRIPTION_REQUIRED',
    });
  }

  req.establishment = establishment;
  req.waiterEstablishmentId = establishmentId;
  return next();
});
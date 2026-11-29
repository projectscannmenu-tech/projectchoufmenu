import { AppError } from '../shared/errors/app-error.js';
import { UserRole } from '../shared/constants/roles.js';
import { subscriptionsRepository } from '../modules/subscriptions/subscriptions.repository.js';
import { asyncHandler } from '../shared/utils/async-handler.js';

export const requireActiveSubscription = asyncHandler(async (req, _res, next) => {
  if (req.user?.role === UserRole.ADMIN) return next();

  const subscription = await subscriptionsRepository.findCurrentForEstablishment(
    req.params.establishmentId,
  );
  if (!subscription) {
    throw new AppError('An active subscription is required for this feature', {
      statusCode: 403,
      code: 'SUBSCRIPTION_REQUIRED',
    });
  }

  req.activeSubscription = subscription;
  return next();
});

import jwt from 'jsonwebtoken';
import { AppError } from '../shared/errors/app-error.js';
import { verifyAccessToken } from '../shared/utils/tokens.js';
import { authService } from '../modules/auth/auth.service.js';
import { asyncHandler } from '../shared/utils/async-handler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const [scheme, token, ...extra] = (req.get('authorization') ?? '').split(' ');

  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    throw new AppError('Authentication required', { statusCode: 401, code: 'UNAUTHENTICATED' });
  }

  let claims;
  try {
    claims = verifyAccessToken(token);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
      throw new AppError('Invalid or expired access token', {
        statusCode: 401,
        code: 'INVALID_TOKEN',
      });
    }
    throw error;
  }

  req.user = await authService.getCurrentUser(claims.sub);
  return next();
});


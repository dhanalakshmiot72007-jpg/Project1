/**
 * JWT configuration helpers.
 * Ensures a configured JWT_SECRET is always present with no hardcoded fallback.
 */

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    const error = new Error('Server authentication configuration error: JWT_SECRET is not set.');
    error.statusCode = 500;
    error.code = 'MISSING_JWT_SECRET';
    throw error;
  }
  return secret;
};

export const getJwtExpiresIn = () => {
  return process.env.JWT_EXPIRES_IN?.trim() || '24h';
};


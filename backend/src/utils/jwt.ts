import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { UserRole } from '../models/User.model.js';
import env from 'dotenv';
env.config();

// ============================================
// TOKEN PAYLOAD STRUCTURE
// ============================================

/**
 * JWT Token Payload Structure
 * 
 * @property userId - MongoDB ObjectId as string
 * @property email - User's email address
 * @property role - User's role (USER | ADMIN)
 * @property iat - Issued at timestamp (auto-added by jwt.sign)
 * @property exp - Expiration timestamp (auto-added by jwt.sign)
 */
export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

// Full payload includes JWT standard claims
export interface DecodedToken extends TokenPayload, JwtPayload {
  iat: number;
  exp: number;
}

// ============================================
// JWT CONFIGURATION
// ============================================

const getJwtSecret = (): string => {
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  // Security: Ensure secret is at least 32 characters
  if (secret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
  return secret;
};

const getJwtExpiry = (): string => {
  return process.env['JWT_EXPIRES_IN'] ?? '15m';
};

// ============================================
// JWT UTILITIES
// ============================================

/**
 * Generate a JWT access token
 * 
 * @param payload - Token payload with userId, email, and role
 * @returns Signed JWT token string
 */
export const generateToken = (payload: TokenPayload): string => {
  const secret = getJwtSecret();
  const expiresIn = getJwtExpiry();

  return jwt.sign(payload, secret, {
    expiresIn,
    algorithm: 'HS256',
  } as SignOptions);
};

/**
 * Verify and decode a JWT token
 * 
 * @param token - JWT token string to verify
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyToken = (token: string): DecodedToken => {
  const secret = getJwtSecret();

  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    }) as DecodedToken;

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
};

/**
 * Extract token from Authorization header
 * 
 * @param authHeader - Authorization header value (Bearer <token>)
 * @returns Token string or null if not found
 */
export const extractTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7); // Remove 'Bearer ' prefix
};

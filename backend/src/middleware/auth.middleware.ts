import type { Request, Response, NextFunction } from 'express';
import { UserRole } from '../models/User.model.js';
import { ApiError, verifyToken, extractTokenFromHeader, type DecodedToken } from '../utils/index.js';

// ============================================
// EXTEND EXPRESS REQUEST TYPE
// ============================================

// Extend Express Request to include user property
declare global {
  namespace Express {
    interface Request {
      user?: DecodedToken;
    }
  }
}

// ============================================
// AUTH MIDDLEWARE - Token Verification
// ============================================

/**
 * Authentication Middleware
 * 
 * Verifies the JWT token from Authorization header.
 * Attaches decoded user info to req.user if valid.
 * 
 * Usage: router.get('/protected', authenticate, handler)
 * 
 * Security:
 * - Validates Bearer token format
 * - Verifies token signature
 * - Checks token expiration
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      throw ApiError.unauthorized('Access token is required');
    }

    const decoded = verifyToken(token);
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }

    // Handle JWT-specific errors
    if (error instanceof Error) {
      if (error.message === 'Token has expired') {
        next(ApiError.unauthorized('Token has expired'));
        return;
      }
      if (error.message === 'Invalid token') {
        next(ApiError.unauthorized('Invalid token'));
        return;
      }
    }

    next(ApiError.unauthorized('Authentication failed'));
  }
};

// ============================================
// ROLE GUARD - Role-Based Authorization
// ============================================

/**
 * Role-Based Authorization Middleware
 * 
 * Restricts access to routes based on user roles.
 * Must be used AFTER authenticate middleware.
 * 
 * Usage: router.post('/admin-only', authenticate, authorize(UserRole.ADMIN), handler)
 * 
 * @param allowedRoles - Array of roles allowed to access the route
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    // Ensure authenticate middleware was called first
    if (!req.user) {
      next(ApiError.unauthorized('Authentication required'));
      return;
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      next(
        ApiError.forbidden(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}`
        )
      );
      return;
    }

    next();
  };
};

// ============================================
// CONVENIENCE GUARDS
// ============================================

/**
 * Admin-Only Guard
 * Shorthand for authorize(UserRole.ADMIN)
 * 
 * Usage: router.delete('/product/:id', authenticate, adminOnly, handler)
 */
export const adminOnly = authorize(UserRole.ADMIN);

/**
 * Any Authenticated User Guard
 * Shorthand for authorize(UserRole.USER, UserRole.ADMIN)
 * 
 * Usage: router.get('/profile', authenticate, anyUser, handler)
 */
export const anyUser = authorize(UserRole.USER, UserRole.ADMIN);

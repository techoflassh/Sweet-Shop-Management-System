import type { Request, Response, NextFunction } from 'express';
import User, { UserRole } from '../models/User.model.js';
import { ApiError, ApiResponse, generateToken, type TokenPayload } from '../utils/index.js';

// ============================================
// AUTH CONTROLLER
// ============================================

/**
 * Register a new user
 * 
 * POST /api/auth/register
 * 
 * Request Body:
 * - name: string (required)
 * - email: string (required)
 * - password: string (required, min 6 chars)
 * - role: 'USER' | 'ADMIN' (optional, defaults to USER)
 * 
 * Response:
 * - success: boolean
 * - message: string
 * - data: { user, token }
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password, role } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
    };

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw ApiError.conflict('User with this email already exists');
    }

    // Create new user (password is hashed in pre-save hook)
    const user = await User.create({
      name,
      email,
      password,
      role: role ?? UserRole.USER,
    });

    // Generate JWT token
    const tokenPayload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const token = generateToken(tokenPayload);

    // Send response (password excluded via toJSON transform)
    res.status(201).json(
      ApiResponse.success('User registered successfully', {
        user: user.toJSON(),
        token,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * 
 * POST /api/auth/login
 * 
 * Request Body:
 * - email: string (required)
 * - password: string (required)
 * 
 * Response:
 * - success: boolean
 * - message: string
 * - data: { user, token }
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    // Find user by email (include password for comparison)
    const user = await User.findByEmail(email);
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate JWT token
    const tokenPayload: TokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const token = generateToken(tokenPayload);

    // Send response
    res.status(200).json(
      ApiResponse.success('Login successful', {
        user: user.toJSON(),
        token,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * 
 * GET /api/auth/me
 * 
 * Requires: authenticate middleware
 * 
 * Response:
 * - success: boolean
 * - message: string
 * - data: { user }
 */
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // req.user is set by authenticate middleware
    if (!req.user) {
      throw ApiError.unauthorized('Not authenticated');
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    res.status(200).json(
      ApiResponse.success('User profile retrieved', {
        user: user.toJSON(),
      })
    );
  } catch (error) {
    next(error);
  }
};

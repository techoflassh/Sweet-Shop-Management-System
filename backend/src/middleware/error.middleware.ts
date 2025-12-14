import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ApiError } from '../utils/index.js';

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

/**
 * Global Error Handler Middleware
 * 
 * Catches all errors and returns standardized JSON response.
 * Differentiates between operational errors and programming errors.
 * 
 * Must be the LAST middleware in the chain.
 */
export const errorHandler: ErrorRequestHandler = (
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Default error values
  let statusCode = 500;
  let message = 'Internal Server Error';
  let isOperational = false;

  // Handle ApiError instances
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    isOperational = err.isOperational;
  } else if (err instanceof Error) {
    message = err.message;
  }

  // Log error for debugging (in development)
  if (process.env['NODE_ENV'] !== 'production') {
    console.error('Error:', {
      statusCode,
      message,
      stack: err.stack,
      isOperational,
    });
  }

  // Send response
  res.status(statusCode).json({
    success: false,
    message,
    // Only include stack trace in development
    ...(process.env['NODE_ENV'] !== 'production' && { stack: err.stack }),
  });
};

// ============================================
// 404 NOT FOUND HANDLER
// ============================================

/**
 * 404 Handler for undefined routes
 * 
 * Place before errorHandler in middleware chain.
 */
export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

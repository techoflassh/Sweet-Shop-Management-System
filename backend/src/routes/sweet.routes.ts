import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  createSweet,
  getAllSweets,
  searchSweets,
  getSweetById,
  updateSweet,
  deleteSweet,
  purchaseSweet,
  restockSweet,
} from '../controllers/sweet.controller.js';
import { authenticate, adminOnly, anyUser } from '../middleware/index.js';
import { validationResult } from 'express-validator';
import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/index.js';
import { SweetCategory } from '../models/Sweet.model.js';

const router = Router();

// ============================================
// VALIDATION MIDDLEWARE
// ============================================

const validate = (req: Request, _res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg).join(', ');
    next(ApiError.badRequest(errorMessages));
    return;
  }
  next();
};

// ============================================
// VALIDATION RULES
// ============================================

const createSweetValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(Object.values(SweetCategory))
    .withMessage(`Category must be one of: ${Object.values(SweetCategory).join(', ')}`),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

const updateSweetValidation = [
  param('id').isMongoId().withMessage('Invalid sweet ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  body('category')
    .optional()
    .isIn(Object.values(SweetCategory))
    .withMessage(`Category must be one of: ${Object.values(SweetCategory).join(', ')}`),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

const idValidation = [
  param('id').isMongoId().withMessage('Invalid sweet ID'),
];

const searchValidation = [
  query('name').optional().trim(),
  query('category')
    .optional()
    .isIn(Object.values(SweetCategory))
    .withMessage(`Invalid category`),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('minPrice must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('maxPrice must be a positive number'),
  query('inStock')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('inStock must be true or false'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
];

const quantityValidation = [
  param('id').isMongoId().withMessage('Invalid sweet ID'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
];

// ============================================
// SWEET ROUTES
// ============================================

/**
 * @route   POST /api/sweets
 * @desc    Create a new sweet
 * @access  Admin only
 */
router.post(
  '/',
  authenticate,
  adminOnly,
  createSweetValidation,
  validate,
  createSweet
);

/**
 * @route   GET /api/sweets
 * @desc    Get all sweets with pagination
 * @access  Public
 */
router.get('/', getAllSweets);

/**
 * @route   GET /api/sweets/search
 * @desc    Search sweets with filters
 * @access  Public
 */
router.get('/search', searchValidation, validate, searchSweets);

/**
 * @route   GET /api/sweets/:id
 * @desc    Get sweet by ID
 * @access  Public
 */
router.get('/:id', idValidation, validate, getSweetById);

/**
 * @route   PUT /api/sweets/:id
 * @desc    Update sweet
 * @access  Admin only
 */
router.put(
  '/:id',
  authenticate,
  adminOnly,
  updateSweetValidation,
  validate,
  updateSweet
);

/**
 * @route   DELETE /api/sweets/:id
 * @desc    Delete sweet
 * @access  Admin only
 */
router.delete(
  '/:id',
  authenticate,
  adminOnly,
  idValidation,
  validate,
  deleteSweet
);

/**
 * @route   POST /api/sweets/:id/purchase
 * @desc    Purchase sweet (reduces stock atomically)
 * @access  Authenticated users
 */
router.post(
  '/:id/purchase',
  authenticate,
  anyUser,
  quantityValidation,
  validate,
  purchaseSweet
);

/**
 * @route   POST /api/sweets/:id/restock
 * @desc    Restock sweet (increases stock)
 * @access  Admin only
 */
router.post(
  '/:id/restock',
  authenticate,
  adminOnly,
  quantityValidation,
  validate,
  restockSweet
);

export default router;

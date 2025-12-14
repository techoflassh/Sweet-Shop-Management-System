import type { Request, Response, NextFunction } from 'express';
import Sweet, { SweetCategory } from '../models/Sweet.model.js';
import { ApiError, ApiResponse } from '../utils/index.js';
import type { Types } from 'mongoose';

// ============================================
// SWEET CONTROLLER
// ============================================

/**
 * Create a new sweet
 * 
 * POST /api/sweets
 * Access: Admin only
 */
export const createSweet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, category, price, quantity, description } = req.body as {
      name: string;
      category: SweetCategory;
      price: number;
      quantity: number;
      description?: string;
    };

    // req.user is set by authenticate middleware
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }

    const sweet = await Sweet.create({
      name,
      category,
      price,
      quantity,
      ...(description !== undefined && { description }),
      createdBy: req.user.userId,
    });

    res.status(201).json(
      ApiResponse.success('Sweet created successfully', { sweet })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all sweets with pagination
 * 
 * GET /api/sweets
 * Access: Public
 * 
 * Query params:
 * - page: number (default: 1)
 * - limit: number (default: 10, max: 50)
 * - sortBy: string (default: createdAt)
 * - order: 'asc' | 'desc' (default: desc)
 */
export const getAllSweets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query['page'] as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query['limit'] as string) || 10));
    const sortBy = (req.query['sortBy'] as string) || 'createdAt';
    const order = req.query['order'] === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [sweets, total] = await Promise.all([
      Sweet.find()
        .sort({ [sortBy]: order })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name email'),
      Sweet.countDocuments(),
    ]);

    res.status(200).json(
      ApiResponse.success('Sweets retrieved successfully', {
        sweets,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Search sweets with filters
 * 
 * GET /api/sweets/search
 * Access: Public
 * 
 * Query params:
 * - name: string (partial match, case-insensitive)
 * - category: SweetCategory
 * - minPrice: number
 * - maxPrice: number
 * - inStock: boolean
 * - page: number
 * - limit: number
 */
export const searchSweets = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      name,
      category,
      minPrice,
      maxPrice,
      inStock,
      page: pageStr,
      limit: limitStr,
    } = req.query as {
      name?: string;
      category?: string;
      minPrice?: string;
      maxPrice?: string;
      inStock?: string;
      page?: string;
      limit?: string;
    };

    const page = Math.max(1, parseInt(pageStr ?? '1'));
    const limit = Math.min(50, Math.max(1, parseInt(limitStr ?? '10')));
    const skip = (page - 1) * limit;

    // Build filter query
    interface FilterQuery {
      name?: { $regex: string; $options: string };
      category?: SweetCategory;
      price?: { $gte?: number; $lte?: number };
      quantity?: { $gt: number };
    }

    const filter: FilterQuery = {};

    // Text search on name (case-insensitive partial match)
    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }

    // Category filter
    if (category && Object.values(SweetCategory).includes(category as SweetCategory)) {
      filter.category = category as SweetCategory;
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // In-stock filter
    if (inStock === 'true') {
      filter.quantity = { $gt: 0 };
    }

    const [sweets, total] = await Promise.all([
      Sweet.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name email'),
      Sweet.countDocuments(filter),
    ]);

    res.status(200).json(
      ApiResponse.success('Search results', {
        sweets,
        filters: { name, category, minPrice, maxPrice, inStock },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get sweet by ID
 * 
 * GET /api/sweets/:id
 * Access: Public
 */
export const getSweetById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const sweet = await Sweet.findById(id).populate('createdBy', 'name email');

    if (!sweet) {
      throw ApiError.notFound('Sweet not found');
    }

    res.status(200).json(
      ApiResponse.success('Sweet retrieved successfully', { sweet })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Update sweet
 * 
 * PUT /api/sweets/:id
 * Access: Admin only
 */
export const updateSweet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body as {
      name?: string;
      category?: SweetCategory;
      price?: number;
      quantity?: number;
      description?: string;
    };

    const sweet = await Sweet.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!sweet) {
      throw ApiError.notFound('Sweet not found');
    }

    res.status(200).json(
      ApiResponse.success('Sweet updated successfully', { sweet })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Delete sweet
 * 
 * DELETE /api/sweets/:id
 * Access: Admin only
 */
export const deleteSweet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const sweet = await Sweet.findByIdAndDelete(id);

    if (!sweet) {
      throw ApiError.notFound('Sweet not found');
    }

    res.status(200).json(
      ApiResponse.success('Sweet deleted successfully', { id })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Purchase sweet (reduces stock atomically)
 * 
 * POST /api/sweets/:id/purchase
 * Access: Authenticated users
 * 
 * Business Logic:
 * - Validates quantity is positive integer
 * - Prevents purchase if insufficient stock
 * - Uses atomic findOneAndUpdate to prevent race conditions
 * - Returns 400 if out of stock or insufficient quantity
 */
export const purchaseSweet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { quantity } = req.body as { quantity: number };

    // Validate quantity
    if (!quantity || quantity <= 0 || !Number.isInteger(quantity)) {
      throw ApiError.badRequest('Quantity must be a positive integer');
    }

    // First check if sweet exists
    const existingSweet = await Sweet.findById(id);
    if (!existingSweet) {
      throw ApiError.notFound('Sweet not found');
    }

    // Check if out of stock
    if (existingSweet.quantity === 0) {
      throw ApiError.badRequest('This item is out of stock');
    }

    // Check if enough quantity available
    if (existingSweet.quantity < quantity) {
      throw ApiError.badRequest(
        `Insufficient stock. Only ${existingSweet.quantity} available`
      );
    }

    // Atomic update: only succeeds if quantity >= requested amount
    // This prevents race conditions in concurrent purchases
    const sweet = await Sweet.findOneAndUpdate(
      {
        _id: id as unknown as Types.ObjectId,
        quantity: { $gte: quantity }, // Only update if sufficient stock
      },
      {
        $inc: { quantity: -quantity }, // Decrement atomically
      },
      {
        new: true, // Return updated document
        runValidators: true,
      }
    ).populate('createdBy', 'name email');

    // If null, another request may have taken the stock
    if (!sweet) {
      throw ApiError.badRequest('Purchase failed - stock may have changed');
    }

    res.status(200).json(
      ApiResponse.success('Purchase successful', {
        sweet,
        purchased: quantity,
        remainingStock: sweet.quantity,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Restock sweet (increases stock atomically)
 * 
 * POST /api/sweets/:id/restock
 * Access: Admin only
 * 
 * Business Logic:
 * - Validates quantity is positive integer
 * - Uses atomic $inc to add stock
 * - Returns updated sweet with new quantity
 */
export const restockSweet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { quantity } = req.body as { quantity: number };

    // Validate quantity
    if (!quantity || quantity <= 0 || !Number.isInteger(quantity)) {
      throw ApiError.badRequest('Quantity must be a positive integer');
    }

    // Check if sweet exists
    const existingSweet = await Sweet.findById(id);
    if (!existingSweet) {
      throw ApiError.notFound('Sweet not found');
    }

    // Atomic increment
    const sweet = await Sweet.findByIdAndUpdate(
      id,
      {
        $inc: { quantity: quantity }, // Increment atomically
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate('createdBy', 'name email');

    res.status(200).json(
      ApiResponse.success('Restock successful', {
        sweet,
        added: quantity,
        previousStock: existingSweet.quantity,
        newStock: sweet?.quantity,
      })
    );
  } catch (error) {
    next(error);
  }
};

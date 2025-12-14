import mongoose, { Schema, Document, Model, Types } from 'mongoose';

// ============================================
// TYPES & INTERFACES
// ============================================

export enum SweetCategory {
  CAKE = 'CAKE',
  PASTRY = 'PASTRY',
  COOKIE = 'COOKIE',
  CHOCOLATE = 'CHOCOLATE',
  CANDY = 'CANDY',
  INDIAN = 'INDIAN',
  ICE_CREAM = 'ICE_CREAM',
  OTHER = 'OTHER',
}

export interface ISweet {
  name: string;
  category: SweetCategory;
  price: number;
  quantity: number;
  description?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISweetDocument extends ISweet, Document {
  isInStock(): boolean;
  reduceQuantity(amount: number): Promise<ISweetDocument>;
}

export interface ISweetModel extends Model<ISweetDocument> {
  findByCategory(category: SweetCategory): Promise<ISweetDocument[]>;
  findInStock(): Promise<ISweetDocument[]>;
  reduceStock(sweetId: Types.ObjectId, amount: number): Promise<ISweetDocument | null>;
}

// ============================================
// SCHEMA DEFINITION
// ============================================

const sweetSchema = new Schema<ISweetDocument, ISweetModel>(
  {
    name: {
      type: String,
      required: [true, 'Sweet name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: Object.values(SweetCategory),
        message: `Category must be one of: ${Object.values(SweetCategory).join(', ')}`,
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: function (v: number) {
          // Ensure price has at most 2 decimal places
          return Number.isFinite(v) && Math.round(v * 100) / 100 === v;
        },
        message: 'Price must have at most 2 decimal places',
      },
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      validate: {
        validator: function (v: number) {
          return Number.isInteger(v);
        },
        message: 'Quantity must be a whole number',
      },
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret: Record<string, unknown>) {
        // Remove internal fields from JSON output
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ============================================
// VIRTUAL FIELDS
// ============================================

sweetSchema.virtual('inStock').get(function () {
  return this.quantity > 0;
});

// ============================================
// INDEXES
// ============================================

// Text index for search functionality
sweetSchema.index({ name: 'text', description: 'text' });

// Index on category for filtering
sweetSchema.index({ category: 1 });

// Index on price for sorting and range queries
sweetSchema.index({ price: 1 });

// Compound index for category + price (common query pattern)
sweetSchema.index({ category: 1, price: 1 });

// Index on quantity for stock queries
sweetSchema.index({ quantity: 1 });

// Index on createdBy for admin-specific queries
sweetSchema.index({ createdBy: 1 });

// Compound index for listing sweets by category sorted by creation date
sweetSchema.index({ category: 1, createdAt: -1 });

// ============================================
// INSTANCE METHODS
// ============================================

sweetSchema.methods.isInStock = function (): boolean {
  return this.quantity > 0;
};

sweetSchema.methods.reduceQuantity = async function (
  amount: number
): Promise<ISweetDocument> {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }
  if (this.quantity < amount) {
    throw new Error('Insufficient stock');
  }
  this.quantity -= amount;
  return this.save();
};

// ============================================
// STATIC METHODS
// ============================================

sweetSchema.statics.findByCategory = function (
  category: SweetCategory
): Promise<ISweetDocument[]> {
  return this.find({ category }).sort({ createdAt: -1 });
};

sweetSchema.statics.findInStock = function (): Promise<ISweetDocument[]> {
  return this.find({ quantity: { $gt: 0 } }).sort({ createdAt: -1 });
};

// Atomic stock reduction to prevent race conditions
sweetSchema.statics.reduceStock = async function (
  sweetId: Types.ObjectId,
  amount: number
): Promise<ISweetDocument | null> {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }

  // Use findOneAndUpdate with $gte to ensure atomic operation
  // This prevents overselling in concurrent scenarios
  const sweet = await this.findOneAndUpdate(
    {
      _id: sweetId,
      quantity: { $gte: amount }, // Only update if sufficient stock
    },
    {
      $inc: { quantity: -amount },
    },
    {
      new: true, // Return updated document
      runValidators: true,
    }
  );

  if (!sweet) {
    throw new Error('Insufficient stock or sweet not found');
  }

  return sweet;
};

// ============================================
// MODEL EXPORT
// ============================================

const Sweet = mongoose.model<ISweetDocument, ISweetModel>('Sweet', sweetSchema);

export default Sweet;

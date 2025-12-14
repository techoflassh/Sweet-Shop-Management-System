import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcrypt';

// ============================================
// TYPES & INTERFACES
// ============================================

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IUserModel extends Model<IUserDocument> {
  findByEmail(email: string): Promise<IUserDocument | null>;
}

// ============================================
// SCHEMA DEFINITION
// ============================================

const userSchema = new Schema<IUserDocument, IUserModel>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (v: string) {
          return /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(v);
        },
        message: 'Please enter a valid email address',
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: {
        values: Object.values(UserRole),
        message: 'Role must be either USER or ADMIN',
      },
      default: UserRole.USER,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    toJSON: {
      transform: function (_doc, ret: Record<string, unknown>) {
        // Remove sensitive and internal fields from JSON output
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ============================================
// INDEXES
// ============================================

// Unique index on email for fast lookups and uniqueness constraint
userSchema.index({ email: 1 }, { unique: true });

// Index on role for filtering users by role
userSchema.index({ role: 1 });

// Compound index for admin queries (find admins sorted by creation date)
userSchema.index({ role: 1, createdAt: -1 });

// ============================================
// MIDDLEWARE (Pre-save password hashing)
// ============================================

userSchema.pre('save', async function () {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return;
  }

  const saltRounds = 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
});

// ============================================
// INSTANCE METHODS
// ============================================

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// ============================================
// STATIC METHODS
// ============================================

userSchema.statics.findByEmail = function (
  email: string
): Promise<IUserDocument | null> {
  return this.findOne({ email: email.toLowerCase() }).select('+password');
};

// ============================================
// MODEL EXPORT
// ============================================

const User = mongoose.model<IUserDocument, IUserModel>('User', userSchema);

export default User;

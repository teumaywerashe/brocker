import { Schema, model, Document } from 'mongoose';

// ---------------------------------------------------------------------------
// TypeScript interface — represents a User document in application code
// ---------------------------------------------------------------------------
export interface IUser extends Document {
  name: string;
  email: string;
  /** bcrypt hash — never returned in API responses (select: false) */
  passwordHash: string;
  role: 'owner' | 'renter';
  phone?: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Mongoose schema
// ---------------------------------------------------------------------------
const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // select: false ensures passwordHash is never included in query results
    // unless explicitly requested with .select('+passwordHash')
    // Satisfies Requirements 1.4 and 10.4
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    // Exactly one of "owner" | "renter" — Requirement 1.5
    role: {
      type: String,
      enum: {
        values: ['owner', 'renter'],
        message: 'Role must be either "owner" or "renter"',
      },
      required: [true, 'Role is required'],
    },
    phone: {
      type: String,
      trim: true,
      default: undefined,
    },
  },
  {
    // Automatically manages createdAt (and updatedAt) timestamps
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------
const User = model<IUser>('User', userSchema);

export default User;

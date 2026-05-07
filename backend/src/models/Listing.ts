import { Schema, model, Document, Types } from 'mongoose';

// ---------------------------------------------------------------------------
// TypeScript interface — represents a Listing document in application code
// ---------------------------------------------------------------------------
export interface IListing extends Document {
  title: string;
  description: string;
  /** Monthly rental price */
  price: number;
  locationName: string;
  latitude: number;
  longitude: number;
  /** Size in square metres (or any consistent unit) */
  size: number;
  /** Array of image URLs — Requirement 3.4 */
  images: string[];
  /** Reference to the owning User — Requirement 3.1 */
  ownerId: Types.ObjectId;
  /** Availability state — Requirement 6.1 */
  status: 'available' | 'rented';
  createdAt: Date;
  updatedAt: Date;
}

// ---------------------------------------------------------------------------
// Mongoose schema
// ---------------------------------------------------------------------------
const listingSchema = new Schema<IListing>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be a non-negative number'],
    },
    locationName: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
    },
    // Requirement 8.2 — latitude/longitude are required; invalid values
    // (outside ±90 / ±180) are rejected at the schema level.
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180'],
    },
    size: {
      type: Number,
      required: [true, 'Size is required'],
      min: [0, 'Size must be a non-negative number'],
    },
    // At least one image URL is expected (enforced at the service layer).
    // The schema stores an array of strings — Requirement 3.4.
    images: {
      type: [String],
      default: [],
    },
    // Soft reference to User._id — Requirement 3.1
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner ID is required'],
    },
    // Default "available" satisfies Requirement 3.5
    // Valid values satisfy Requirement 6.1
    status: {
      type: String,
      enum: {
        values: ['available', 'rented'],
        message: 'Status must be either "available" or "rented"',
      },
      default: 'available',
      required: [true, 'Status is required'],
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps
    // Satisfies Requirements 3.1 and 5.1
    timestamps: true,
  }
);

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------
const Listing = model<IListing>('Listing', listingSchema);

export default Listing;

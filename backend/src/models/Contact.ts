import { Schema, model, Document, Types } from 'mongoose';

// ---------------------------------------------------------------------------
// TypeScript interface — represents a Contact/Inquiry document in application code
// ---------------------------------------------------------------------------
export interface IContact extends Document {
  /** Reference to the Listing being inquired about — Requirement 7.1 */
  houseId: Types.ObjectId;
  /** Name of the person sending the inquiry — Requirement 7.1 */
  senderName: string;
  /** The inquiry message body — Requirement 7.1 */
  message: string;
  /** Contact details (e.g. email or phone) for the owner to reply — Requirement 7.1 */
  contactInfo: string;
  createdAt: Date;
}

// ---------------------------------------------------------------------------
// Mongoose schema
// ---------------------------------------------------------------------------
const contactSchema = new Schema<IContact>(
  {
    // Soft reference to Listing._id — Requirement 7.1
    houseId: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: [true, 'houseId is required'],
    },
    senderName: {
      type: String,
      required: [true, 'senderName is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'message is required'],
      trim: true,
    },
    contactInfo: {
      type: String,
      required: [true, 'contactInfo is required'],
      trim: true,
    },
  },
  {
    // Automatically manages createdAt timestamp — Requirement 7.1
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------
const Contact = model<IContact>('Contact', contactSchema);

export default Contact;

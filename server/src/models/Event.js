import mongoose from 'mongoose';

const eventImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '', trim: true },
    caption: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
    },
    fullDescription: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['Workshop', 'Hackathon', 'Seminar', 'Competition', 'Bootcamp', 'Meetup', 'Other'],
      default: 'Workshop',
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      default: '',
      trim: true,
    },
    endTime: {
      type: String,
      default: '',
      trim: true,
    },
    venue: {
      type: String,
      default: '',
      trim: true,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    meetingLink: {
      type: String,
      default: '',
      trim: true,
    },
    registrationUrl: {
      type: String,
      default: '',
      trim: true,
    },
    registrationDeadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Registrations Open', 'Registration Closed', 'Completed', 'Cancelled'],
      default: 'Upcoming',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    coverImageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    // Unlimited photographs supported
    images: {
      type: [eventImageSchema],
      default: [],
    },
  },
  { timestamps: true }
);

eventSchema.index({ date: -1, isFeatured: -1 });
eventSchema.index({ status: 1, date: 1 });

export default mongoose.model('Event', eventSchema);

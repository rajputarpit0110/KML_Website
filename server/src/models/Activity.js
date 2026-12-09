import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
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
    category: {
      type: String,
      default: 'Technical Session',
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    registrationUrl: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Registrations Open', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

activitySchema.index({ date: 1 });

export default mongoose.model('Activity', activitySchema);

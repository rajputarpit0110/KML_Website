import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    photoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    domain: {
      type: String,
      required: [true, 'Technical domain is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      default: 'Member',
    },
    batchYear: {
      type: Number,
      required: [true, 'Academic batch year is required'],
      min: [2015, 'Batch year seems invalid'],
      max: [2040, 'Batch year seems invalid'],
    },
    branch: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      trim: true,
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    portfolioUrl: {
      type: String,
      default: '',
      trim: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

memberSchema.index({ batchYear: -1, domain: 1, designation: 1 });
memberSchema.index({ fullName: 'text' });

export default mongoose.model('Member', memberSchema);

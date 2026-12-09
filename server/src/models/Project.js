import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['project', 'achievement'],
      default: 'project',
    },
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
    domain: {
      type: String,
      default: 'AI & Machine Learning',
      trim: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    contributors: {
      type: [String],
      default: [],
    },
    awardOrRecognition: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ type: 1, isFeatured: -1, date: -1 });

export default mongoose.model('Project', projectSchema);

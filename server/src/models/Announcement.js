import mongoose from 'mongoose';

const announcementLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Announcement message is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['Workshop', 'Recruitment', 'Hackathon', 'Technical Session', 'Club Update', 'General'],
      default: 'General',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    links: {
      type: [announcementLinkSchema],
      default: [],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

announcementSchema.index({ isPinned: -1, isFeatured: -1, date: -1 });

export default mongoose.model('Announcement', announcementSchema);

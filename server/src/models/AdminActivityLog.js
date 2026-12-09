import mongoose from 'mongoose';

const adminActivityLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    adminName: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g., 'CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'LOGIN'
    },
    entity: {
      type: String,
      required: true, // e.g., 'Announcement', 'Event', 'Member', 'Domain', 'Settings'
    },
    details: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

adminActivityLogSchema.index({ createdAt: -1 });

export default mongoose.model('AdminActivityLog', adminActivityLogSchema);

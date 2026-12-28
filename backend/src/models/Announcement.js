import mongoose from 'mongoose';

export const ANNOUNCEMENT_CATEGORIES = ['general', 'academic', 'event', 'urgent'];

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required'],
      trim: true,
      minlength: [10, 'Content must be at least 10 characters'],
      maxlength: [3000, 'Content cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      enum: ANNOUNCEMENT_CATEGORIES,
      default: 'general',
    },
    pinned: {
      type: Boolean,
      default: false,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

announcementSchema.index({ pinned: -1, createdAt: -1 });
announcementSchema.index({ category: 1 });

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;

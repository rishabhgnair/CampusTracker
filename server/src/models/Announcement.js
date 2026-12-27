import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: {
      type: String,
      trim: true,
      default: 'Faculty Admin (Demo)',
      maxlength: 100,
    },
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
      maxlength: 160,
    },
    content: {
      type: String,
      required: [true, 'Announcement content is required'],
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      enum: ['academic', 'exam', 'holiday', 'event', 'urgent'],
      default: 'academic',
      index: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'All Departments',
      maxlength: 80,
    },
    semester: {
      type: String,
      trim: true,
      default: 'All Semesters',
      maxlength: 40,
    },
    pinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: true,
    },
    sourceLabel: {
      type: String,
      enum: ['demo', 'official'],
      default: 'demo',
    },
    expiresAt: {
      type: Date,
      default: null,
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
announcementSchema.index({ title: 'text', content: 'text', department: 'text' });

export const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;

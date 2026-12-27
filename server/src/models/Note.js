import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    topics: {
      type: [String],
      default: [],
    },
    resourceType: {
      type: String,
      enum: ['pdf', 'document', 'slides', 'link', 'note'],
      default: 'note',
    },
    externalUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    file: {
      originalName: { type: String, default: '' },
      filename: { type: String, default: '' },
      path: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      size: { type: Number, default: 0 },
    },
    isPinned: {
      type: Boolean,
      default: false,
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

noteSchema.index({ title: 'text', description: 'text', topics: 'text' });
noteSchema.index({ user: 1, subject: 1, createdAt: -1 });

export const Note = mongoose.model('Note', noteSchema);
export default Note;

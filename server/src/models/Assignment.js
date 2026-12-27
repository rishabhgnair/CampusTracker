import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const assignmentSchema = new mongoose.Schema(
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
      required: [true, 'Assignment title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    faculty: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    deadline: {
      type: Date,
      required: [true, 'Submission deadline is required'],
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'submitted'],
      default: 'pending',
      index: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    submissionNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    maxMarks: {
      type: Number,
      min: 0,
      max: 500,
      default: null,
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

assignmentSchema.virtual('isOverdue').get(function isOverdue() {
  return this.status !== 'submitted' && this.deadline && new Date(this.deadline) < new Date();
});

assignmentSchema.index({ user: 1, deadline: 1 });
assignmentSchema.index({ user: 1, status: 1, deadline: 1 });
assignmentSchema.index({ title: 'text', description: 'text', faculty: 'text' });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;

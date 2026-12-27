import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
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
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: 140,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    plannedMinutes: {
      type: Number,
      min: 5,
      max: 600,
      default: 45,
    },
    durationMinutes: {
      type: Number,
      min: 0,
      max: 600,
      default: 0,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    focusRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    status: {
      type: String,
      enum: ['planned', 'completed', 'skipped'],
      default: 'planned',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 800,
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

studySessionSchema.index({ user: 1, date: -1 });

export const StudySession = mongoose.model('StudySession', studySessionSchema);
export default StudySession;

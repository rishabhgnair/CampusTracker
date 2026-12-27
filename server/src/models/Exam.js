import mongoose from 'mongoose';

const syllabusItemSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true,
      maxlength: 160,
    },
    unit: {
      type: String,
      trim: true,
      default: '',
      maxlength: 40,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const examSchema = new mongoose.Schema(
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
      required: [true, 'Examination title is required'],
      trim: true,
      maxlength: 140,
    },
    type: {
      type: String,
      enum: ['semester', 'internal', 'quiz'],
      default: 'semester',
      index: true,
    },
    examDate: {
      type: Date,
      required: [true, 'Exam date is required'],
      index: true,
    },
    startTime: {
      type: String,
      trim: true,
      default: '09:30',
      maxlength: 20,
    },
    durationMinutes: {
      type: Number,
      min: 10,
      max: 480,
      default: 180,
    },
    venue: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    totalMarks: {
      type: Number,
      min: 1,
      max: 500,
      default: 100,
    },
    prepStatus: {
      type: String,
      enum: ['not_started', 'in_progress', 'ready', 'completed'],
      default: 'not_started',
    },
    syllabusItems: {
      type: [syllabusItemSchema],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1500,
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

examSchema.virtual('syllabusProgress').get(function syllabusProgress() {
  if (!this.syllabusItems || this.syllabusItems.length === 0) return 0;
  const done = this.syllabusItems.filter((item) => item.completed).length;
  return Math.round((done / this.syllabusItems.length) * 100);
});

examSchema.index({ user: 1, examDate: 1 });

export const Exam = mongoose.model('Exam', examSchema);
export default Exam;

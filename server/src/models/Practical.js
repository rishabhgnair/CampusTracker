import mongoose from 'mongoose';

const experimentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Experiment name is required'],
      trim: true,
      maxlength: 160,
    },
    performed: {
      type: Boolean,
      default: false,
    },
    recordWritten: {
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

const practicalSchema = new mongoose.Schema(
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
      required: [true, 'Practical title is required'],
      trim: true,
      maxlength: 140,
    },
    experimentNo: {
      type: String,
      trim: true,
      default: '',
      maxlength: 30,
    },
    labManualRef: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1500,
    },
    submissionDeadline: {
      type: Date,
      required: [true, 'Practical file deadline is required'],
      index: true,
    },
    fileSubmitted: {
      type: Boolean,
      default: false,
    },
    fileSubmittedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
      index: true,
    },
    experiments: {
      type: [experimentSchema],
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

practicalSchema.virtual('experimentProgress').get(function experimentProgress() {
  if (!this.experiments || this.experiments.length === 0) {
    return this.status === 'completed' ? 100 : 0;
  }
  const done = this.experiments.filter((exp) => exp.performed && exp.recordWritten).length;
  return Math.round((done / this.experiments.length) * 100);
});

practicalSchema.index({ user: 1, submissionDeadline: 1 });

export const Practical = mongoose.model('Practical', practicalSchema);
export default Practical;

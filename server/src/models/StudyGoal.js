import mongoose from 'mongoose';

const studyGoalSchema = new mongoose.Schema(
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
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: 140,
    },
    scope: {
      type: String,
      enum: ['daily', 'weekly'],
      default: 'daily',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    targetMinutes: {
      type: Number,
      min: 0,
      max: 4200,
      default: 60,
    },
    completedMinutes: {
      type: Number,
      min: 0,
      max: 4200,
      default: 0,
    },
    isRevisionItem: {
      type: Boolean,
      default: false,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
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

studyGoalSchema.index({ user: 1, scope: 1, completed: 1 });

export const StudyGoal = mongoose.model('StudyGoal', studyGoalSchema);
export default StudyGoal;

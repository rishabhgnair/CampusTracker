import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
    remindAt: {
      type: Date,
      required: [true, 'Reminder date and time is required'],
      index: true,
    },
    interval: {
      type: String,
      enum: ['once', 'daily', 'weekly'],
      default: 'once',
    },
    channel: {
      type: String,
      enum: ['in_app', 'email', 'both'],
      default: 'in_app',
    },
    relatedType: {
      type: String,
      enum: ['assignment', 'exam', 'homework', 'practical', 'custom'],
      default: 'custom',
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'triggered', 'dismissed'],
      default: 'active',
      index: true,
    },
    lastTriggeredAt: {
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

reminderSchema.index({ status: 1, remindAt: 1 });
reminderSchema.index({ user: 1, status: 1, remindAt: 1 });

export const Reminder = mongoose.model('Reminder', reminderSchema);
export default Reminder;

import mongoose from 'mongoose';

const attendanceEntrySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'cancelled'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
  },
  { _id: true }
);

const attendanceSchema = new mongoose.Schema(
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
    },
    totalClasses: {
      type: Number,
      required: true,
      min: [0, 'Total classes cannot be negative'],
      default: 0,
    },
    attendedClasses: {
      type: Number,
      required: true,
      min: [0, 'Attended classes cannot be negative'],
      default: 0,
      validate: {
        validator(val) {
          return val <= this.totalClasses;
        },
        message: 'Attended classes cannot exceed total classes',
      },
    },
    requiredPercentage: {
      type: Number,
      min: 50,
      max: 100,
      default: 75,
    },
    source: {
      type: String,
      enum: ['student_entered'],
      default: 'student_entered',
    },
    history: {
      type: [attendanceEntrySchema],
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

attendanceSchema.virtual('percentage').get(function percentage() {
  if (!this.totalClasses || this.totalClasses === 0) return 0;
  return Number(((this.attendedClasses / this.totalClasses) * 100).toFixed(1));
});

attendanceSchema.virtual('standing').get(function standing() {
  if (this.totalClasses === 0) return 'no_data';
  const pct = (this.attendedClasses / this.totalClasses) * 100;
  if (pct >= this.requiredPercentage) return 'safe';
  if (pct >= this.requiredPercentage - 10) return 'warning';
  return 'critical';
});

attendanceSchema.virtual('classesNeeded').get(function classesNeeded() {
  const req = this.requiredPercentage / 100;
  if (req >= 1) return this.attendedClasses < this.totalClasses ? Infinity : 0;
  if (this.totalClasses === 0) return 0;
  if (this.attendedClasses / this.totalClasses >= req) return 0;
  return Math.max(0, Math.ceil((req * this.totalClasses - this.attendedClasses) / (1 - req)));
});

attendanceSchema.virtual('classesCanMiss').get(function classesCanMiss() {
  const req = this.requiredPercentage / 100;
  if (req <= 0 || this.totalClasses === 0) return 0;
  if (this.attendedClasses / this.totalClasses < req) return 0;
  return Math.max(0, Math.floor((this.attendedClasses - req * this.totalClasses) / req));
});

attendanceSchema.index({ user: 1, subject: 1 }, { unique: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;

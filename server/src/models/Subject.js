import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [100, 'Subject name cannot exceed 100 characters'],
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      trim: true,
      uppercase: true,
      maxlength: [20, 'Subject code cannot exceed 20 characters'],
    },
    faculty: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    credits: {
      type: Number,
      min: 1,
      max: 10,
      default: 3,
    },
    semester: {
      type: Number,
      min: 1,
      max: 12,
      default: 1,
    },
    color: {
      type: String,
      default: '#4F46E5',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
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

subjectSchema.index({ user: 1, code: 1 }, { unique: true });

export const Subject = mongoose.model('Subject', subjectSchema);
export default Subject;

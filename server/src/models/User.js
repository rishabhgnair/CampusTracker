import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const notificationPrefsSchema = new mongoose.Schema(
  {
    inApp: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
    browser: { type: Boolean, default: false },
    dailySummary: { type: Boolean, default: true },
    overdueAlerts: { type: Boolean, default: true },
    examAlerts: { type: Boolean, default: true },
    defaultLeadMinutes: { type: Number, default: 60, min: 5, max: 10080 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    college: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    branch: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    semester: {
      type: Number,
      min: 1,
      max: 12,
      default: 1,
    },
    enrollmentNo: {
      type: String,
      trim: true,
      default: '',
      maxlength: 40,
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: 300,
    },
    avatarColor: {
      type: String,
      default: '#4F46E5',
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'light',
    },
    attendanceThreshold: {
      type: Number,
      min: 50,
      max: 100,
      default: 75,
    },
    notificationPrefs: {
      type: notificationPrefsSchema,
      default: () => ({}),
    },
    resetPasswordToken: {
      type: String,
      select: false,
      default: null,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);
export default User;

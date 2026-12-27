import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_track',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'campus_track_dev_only_secret_change_in_prod'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  uploadDir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
  maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024,
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'CampusTrack <noreply@campustrack.local>',
  },
  reminderCheckIntervalMs: Number(process.env.REMINDER_CHECK_INTERVAL_MS) || 60000,
  enableReminderScheduler: process.env.ENABLE_REMINDER_SCHEDULER !== 'false',
  demoStudent: {
    email: process.env.DEMO_STUDENT_EMAIL || 'alex.student@campustrack.edu',
    password: process.env.DEMO_STUDENT_PASSWORD || 'Password123!',
  },
  demoAdmin: {
    email: process.env.DEMO_ADMIN_EMAIL || 'faculty.demo@campustrack.edu',
    password: process.env.DEMO_ADMIN_PASSWORD || 'AdminDemo123!',
  },
};

export function validateEnv() {
  if (env.isProd && (!env.jwtSecret || env.jwtSecret.length < 24)) {
    throw new Error('JWT_SECRET must be set to a strong string (24+ chars) in production.');
  }
  if (env.isProd && !process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI must be set in production.');
  }
}

export default env;

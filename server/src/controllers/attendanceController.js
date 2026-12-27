import { Attendance, Subject } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listAttendance = asyncHandler(async (req, res) => {
  const records = await Attendance.find({ user: req.user._id })
    .populate('subject', 'name code color faculty credits')
    .sort({ createdAt: 1 });

  const threshold = req.user.attendanceThreshold || 75;
  let totalAll = 0;
  let attendedAll = 0;
  let lowCount = 0;

  for (const r of records) {
    totalAll += r.totalClasses;
    attendedAll += r.attendedClasses;
    if (r.totalClasses > 0 && r.percentage < r.requiredPercentage) {
      lowCount += 1;
    }
  }

  const overallPercentage =
    totalAll > 0 ? Number(((attendedAll / totalAll) * 100).toFixed(1)) : 0;

  return sendSuccess(res, {
    message: 'Attendance records loaded.',
    data: {
      records,
      summary: {
        totalSubjects: records.length,
        totalClasses: totalAll,
        attendedClasses: attendedAll,
        overallPercentage,
        requiredThreshold: threshold,
        subjectsBelowThreshold: lowCount,
        disclaimer:
          'Attendance figures are self-reported student entries unless integrated with an official college ERP.',
      },
    },
  });
});

export const upsertAttendance = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
  if (!subject) throw ApiError.badRequest('Selected subject was not found.');

  const totalClasses = Number(req.body.totalClasses);
  const attendedClasses = Number(req.body.attendedClasses);
  if (attendedClasses > totalClasses) {
    throw ApiError.badRequest('Attended classes cannot exceed total classes.');
  }

  const requiredPercentage =
    req.body.requiredPercentage !== undefined
      ? Number(req.body.requiredPercentage)
      : req.user.attendanceThreshold || 75;

  const record = await Attendance.findOneAndUpdate(
    { user: req.user._id, subject: subject._id },
    {
      $set: {
        totalClasses,
        attendedClasses,
        requiredPercentage,
        source: 'student_entered',
      },
    },
    { upsert: true, new: true, runValidators: true }
  ).populate('subject', 'name code color faculty credits');

  return sendSuccess(res, {
    message: 'Attendance updated.',
    data: { record },
  });
});

export const markClassAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!record) throw ApiError.notFound('Attendance record not found.');

  const { status, date, note = '' } = req.body;

  if (status === 'present') {
    record.totalClasses += 1;
    record.attendedClasses += 1;
  } else if (status === 'absent') {
    record.totalClasses += 1;
  }
  // 'cancelled' logs in history without incrementing totalClasses

  record.history.push({
    date: date ? new Date(date) : new Date(),
    status,
    note,
  });

  // Keep latest 100 entries for bounded document size
  if (record.history.length > 100) {
    record.history = record.history.slice(-100);
  }

  await record.save();
  await record.populate('subject', 'name code color faculty credits');

  return sendSuccess(res, {
    message:
      status === 'present'
        ? 'Marked present!'
        : status === 'absent'
        ? 'Marked absent.'
        : 'Class logged as cancelled.',
    data: { record },
  });
});

export const updateAttendanceById = asyncHandler(async (req, res) => {
  const record = await Attendance.findOne({ _id: req.params.id, user: req.user._id });
  if (!record) throw ApiError.notFound('Attendance record not found.');

  if (req.body.totalClasses !== undefined) record.totalClasses = Number(req.body.totalClasses);
  if (req.body.attendedClasses !== undefined) record.attendedClasses = Number(req.body.attendedClasses);
  if (req.body.requiredPercentage !== undefined) {
    record.requiredPercentage = Number(req.body.requiredPercentage);
  }
  if (record.attendedClasses > record.totalClasses) {
    throw ApiError.badRequest('Attended classes cannot exceed total classes.');
  }

  await record.save();
  await record.populate('subject', 'name code color faculty credits');

  return sendSuccess(res, {
    message: 'Attendance record saved.',
    data: { record },
  });
});

export const deleteAttendance = asyncHandler(async (req, res) => {
  const record = await Attendance.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!record) throw ApiError.notFound('Attendance record not found.');
  return sendSuccess(res, { message: 'Attendance record deleted.' });
});

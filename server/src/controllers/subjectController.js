import {
  Assignment,
  Attendance,
  Exam,
  Homework,
  Note,
  Practical,
  Subject,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listSubjects = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const subjects = await Subject.find({ user: userId }).sort({ name: 1 }).lean();

  const [assignmentsAgg, examsAgg, notesAgg, attendanceDocs] = await Promise.all([
    Assignment.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$subject',
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $ne: ['$status', 'submitted'] }, 1, 0] } },
        },
      },
    ]),
    Exam.aggregate([
      { $match: { user: userId, examDate: { $gte: new Date() } } },
      { $group: { _id: '$subject', upcoming: { $sum: 1 } } },
    ]),
    Note.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
    ]),
    Attendance.find({ user: userId }).lean(),
  ]);

  const assignmentMap = new Map(assignmentsAgg.map((i) => [String(i._id), i]));
  const examMap = new Map(examsAgg.map((i) => [String(i._id), i.upcoming]));
  const noteMap = new Map(notesAgg.map((i) => [String(i._id), i.count]));
  const attMap = new Map(attendanceDocs.map((a) => [String(a.subject), a]));

  const enriched = subjects.map((sub) => {
    const id = String(sub._id);
    const aStat = assignmentMap.get(id) || { total: 0, pending: 0 };
    const att = attMap.get(id);
    const pct = att && att.totalClasses > 0
      ? Number(((att.attendedClasses / att.totalClasses) * 100).toFixed(1))
      : null;

    return {
      ...sub,
      stats: {
        assignmentsTotal: aStat.total,
        assignmentsPending: aStat.pending,
        upcomingExams: examMap.get(id) || 0,
        notesCount: noteMap.get(id) || 0,
        attendancePercentage: pct,
      },
    };
  });

  return sendSuccess(res, {
    message: 'Subjects loaded.',
    data: { subjects: enriched },
  });
});

export const getSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) throw ApiError.notFound('Subject not found.');
  return sendSuccess(res, { data: { subject } });
});

export const createSubject = asyncHandler(async (req, res) => {
  const { name, code, faculty, credits, semester, color, description } = req.body;
  const subject = await Subject.create({
    user: req.user._id,
    name,
    code: code.toUpperCase(),
    faculty: faculty || '',
    credits: credits ? Number(credits) : 3,
    semester: semester ? Number(semester) : req.user.semester || 1,
    color: color || '#4F46E5',
    description: description || '',
  });

  // Automatically initialize an attendance tracker row for convenience
  await Attendance.findOneAndUpdate(
    { user: req.user._id, subject: subject._id },
    {
      $setOnInsert: {
        user: req.user._id,
        subject: subject._id,
        totalClasses: 0,
        attendedClasses: 0,
        requiredPercentage: req.user.attendanceThreshold || 75,
        source: 'student_entered',
      },
    },
    { upsert: true }
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Subject added successfully.',
    data: { subject },
  });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const allowed = ['name', 'code', 'faculty', 'credits', 'semester', 'color', 'description'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = key === 'code' ? String(req.body[key]).toUpperCase() : req.body[key];
    }
  }

  const subject = await Subject.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!subject) throw ApiError.notFound('Subject not found.');
  return sendSuccess(res, {
    message: 'Subject updated successfully.',
    data: { subject },
  });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!subject) throw ApiError.notFound('Subject not found.');

  await Promise.all([
    Assignment.deleteMany({ user: req.user._id, subject: subject._id }),
    Exam.deleteMany({ user: req.user._id, subject: subject._id }),
    Homework.deleteMany({ user: req.user._id, subject: subject._id }),
    Practical.deleteMany({ user: req.user._id, subject: subject._id }),
    Attendance.deleteMany({ user: req.user._id, subject: subject._id }),
    Note.deleteMany({ user: req.user._id, subject: subject._id }),
  ]);

  return sendSuccess(res, {
    message: 'Subject and linked academic items deleted.',
  });
});

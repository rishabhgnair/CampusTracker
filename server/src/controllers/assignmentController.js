import fs from 'node:fs';
import { Assignment, Subject } from '../models/index.js';
import { deleteStoredFile, resolveSafeUploadPath } from '../config/upload.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

async function verifySubjectOwnership(subjectId, userId) {
  const subject = await Subject.findOne({ _id: subjectId, user: userId });
  if (!subject) {
    throw ApiError.badRequest('Selected subject was not found in your account.');
  }
  return subject;
}

export const listAssignments = asyncHandler(async (req, res) => {
  const {
    search = '',
    status,
    priority,
    subject,
    overdue,
    sortBy = 'deadline',
    sortOrder = 'asc',
    page = '1',
    limit = '50',
  } = req.query;

  const filter = { user: req.user._id };

  if (status && ['pending', 'in_progress', 'submitted'].includes(status)) {
    filter.status = status;
  }
  if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
    filter.priority = priority;
  }
  if (subject) {
    filter.subject = subject;
  }
  if (overdue === 'true') {
    filter.status = { $ne: 'submitted' };
    filter.deadline = { $lt: new Date() };
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { faculty: rx }];
  }

  const allowedSorts = ['deadline', 'createdAt', 'priority', 'title', 'status'];
  const sortField = allowedSorts.includes(sortBy) ? sortBy : 'deadline';
  const sortDir = sortOrder === 'desc' ? -1 : 1;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [assignments, total, summaryAgg] = await Promise.all([
    Assignment.find(filter)
      .populate('subject', 'name code color faculty')
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limitNum),
    Assignment.countDocuments(filter),
    Assignment.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          submitted: { $sum: { $cond: [{ $eq: ['$status', 'submitted'] }, 1, 0] } },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$status', 'submitted'] },
                    { $lt: ['$deadline', new Date()] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const summary = summaryAgg[0] || {
    total: 0,
    pending: 0,
    inProgress: 0,
    submitted: 0,
    overdue: 0,
  };

  return sendSuccess(res, {
    message: 'Assignments loaded.',
    data: { assignments, summary },
    meta: buildPaginationMeta({ page: pageNum, limit: limitNum, total }),
  });
});

export const getAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('subject', 'name code color faculty');

  if (!assignment) throw ApiError.notFound('Assignment not found.');
  return sendSuccess(res, { data: { assignment } });
});

export const createAssignment = asyncHandler(async (req, res) => {
  const subject = await verifySubjectOwnership(req.body.subject, req.user._id);

  const attachments = (req.files || []).map((file) => ({
    originalName: file.originalname,
    filename: file.filename,
    path: file.path,
    mimeType: file.mimetype,
    size: file.size,
  }));

  const status = req.body.status || 'pending';
  const assignment = await Assignment.create({
    user: req.user._id,
    subject: subject._id,
    title: req.body.title,
    description: req.body.description || '',
    faculty: req.body.faculty || subject.faculty || '',
    deadline: new Date(req.body.deadline),
    priority: req.body.priority || 'medium',
    status,
    submittedAt: status === 'submitted' ? new Date() : null,
    maxMarks: req.body.maxMarks !== undefined && req.body.maxMarks !== '' ? Number(req.body.maxMarks) : null,
    attachments,
  });

  await assignment.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Assignment created successfully.',
    data: { assignment },
  });
});

export const updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!assignment) throw ApiError.notFound('Assignment not found.');

  if (req.body.subject && String(req.body.subject) !== String(assignment.subject)) {
    await verifySubjectOwnership(req.body.subject, req.user._id);
    assignment.subject = req.body.subject;
  }

  const fields = ['title', 'description', 'faculty', 'priority', 'submissionNote'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      assignment[field] = req.body[field];
    }
  }
  if (req.body.deadline !== undefined) {
    assignment.deadline = new Date(req.body.deadline);
  }
  if (req.body.maxMarks !== undefined) {
    assignment.maxMarks = req.body.maxMarks === '' || req.body.maxMarks === null ? null : Number(req.body.maxMarks);
  }
  if (req.body.status !== undefined) {
    assignment.status = req.body.status;
    assignment.submittedAt = req.body.status === 'submitted' ? assignment.submittedAt || new Date() : null;
  }

  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      assignment.attachments.push({
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        mimeType: file.mimetype,
        size: file.size,
      });
    }
  }

  await assignment.save();
  await assignment.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    message: 'Assignment updated successfully.',
    data: { assignment },
  });
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!assignment) throw ApiError.notFound('Assignment not found.');

  assignment.status = 'submitted';
  assignment.submittedAt = new Date();
  if (req.body.submissionNote !== undefined) {
    assignment.submissionNote = req.body.submissionNote;
  }
  await assignment.save();
  await assignment.populate('subject', 'name code color faculty');

  return sendSuccess(res, {
    message: 'Assignment marked as submitted!',
    data: { assignment },
  });
});

export const deleteAttachment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!assignment) throw ApiError.notFound('Assignment not found.');

  const att = assignment.attachments.id(req.params.attachmentId);
  if (!att) throw ApiError.notFound('Attachment not found.');

  deleteStoredFile(att.filename);
  att.deleteOne();
  await assignment.save();

  return sendSuccess(res, {
    message: 'Attachment removed.',
    data: { assignment },
  });
});

export const downloadAttachment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!assignment) throw ApiError.notFound('Assignment not found.');

  const att = assignment.attachments.id(req.params.attachmentId);
  if (!att) throw ApiError.notFound('Attachment not found.');

  const safePath = resolveSafeUploadPath(att.filename);
  if (!fs.existsSync(safePath)) {
    throw ApiError.notFound('File is no longer available on the server.');
  }

  return res.download(safePath, att.originalName);
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!assignment) throw ApiError.notFound('Assignment not found.');

  for (const att of assignment.attachments || []) {
    deleteStoredFile(att.filename);
  }

  return sendSuccess(res, { message: 'Assignment deleted successfully.' });
});

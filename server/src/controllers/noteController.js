import fs from 'node:fs';
import { Note, Subject } from '../models/index.js';
import { deleteStoredFile, resolveSafeUploadPath } from '../config/upload.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

function parseTopics(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean).slice(0, 15);
  }
  return String(raw)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 15);
}

export const listNotes = asyncHandler(async (req, res) => {
  const { subject, resourceType, search = '', topic } = req.query;
  const filter = { user: req.user._id };

  if (subject) filter.subject = subject;
  if (resourceType && ['pdf', 'document', 'slides', 'link', 'note'].includes(resourceType)) {
    filter.resourceType = resourceType;
  }
  if (topic && topic.trim()) {
    filter.topics = { $in: [new RegExp(escapeRegex(topic.trim()), 'i')] };
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { topics: rx }];
  }

  const notes = await Note.find(filter)
    .populate('subject', 'name code color')
    .sort({ isPinned: -1, createdAt: -1 });

  return sendSuccess(res, {
    message: 'Study resources loaded.',
    data: { notes },
  });
});

export const createNote = asyncHandler(async (req, res) => {
  const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
  if (!subject) throw ApiError.badRequest('Selected subject was not found.');

  let inferredType = req.body.resourceType || 'note';
  let fileMeta = { originalName: '', filename: '', path: '', mimeType: '', size: 0 };

  if (req.file) {
    fileMeta = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
    };
    if (!req.body.resourceType) {
      if (req.file.mimetype === 'application/pdf') inferredType = 'pdf';
      else if (req.file.mimetype.includes('presentation')) inferredType = 'slides';
      else inferredType = 'document';
    }
  } else if (req.body.externalUrl && !req.body.resourceType) {
    inferredType = 'link';
  }

  const note = await Note.create({
    user: req.user._id,
    subject: subject._id,
    title: req.body.title,
    description: req.body.description || '',
    topics: parseTopics(req.body.topics),
    resourceType: inferredType,
    externalUrl: req.body.externalUrl || '',
    file: fileMeta,
    isPinned: req.body.isPinned === true || req.body.isPinned === 'true',
  });

  await note.populate('subject', 'name code color');

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Study resource added successfully.',
    data: { note },
  });
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) throw ApiError.notFound('Study resource not found.');

  if (req.body.subject && String(req.body.subject) !== String(note.subject)) {
    const subject = await Subject.findOne({ _id: req.body.subject, user: req.user._id });
    if (!subject) throw ApiError.badRequest('Selected subject was not found.');
    note.subject = subject._id;
  }

  for (const field of ['title', 'description', 'resourceType', 'externalUrl']) {
    if (req.body[field] !== undefined) note[field] = req.body[field];
  }
  if (req.body.topics !== undefined) note.topics = parseTopics(req.body.topics);
  if (req.body.isPinned !== undefined) {
    note.isPinned = req.body.isPinned === true || req.body.isPinned === 'true';
  }

  if (req.file) {
    deleteStoredFile(note.file?.filename);
    note.file = {
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
    };
  }

  await note.save();
  await note.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: 'Study resource updated.',
    data: { note },
  });
});

export const downloadNoteFile = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) throw ApiError.notFound('Study resource not found.');
  if (!note.file?.filename) {
    throw ApiError.badRequest('This resource does not have an attached file.');
  }

  const safePath = resolveSafeUploadPath(note.file.filename);
  if (!fs.existsSync(safePath)) {
    throw ApiError.notFound('File is no longer available on the server.');
  }

  return res.download(safePath, note.file.originalName);
});

export const togglePinNote = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) throw ApiError.notFound('Study resource not found.');

  note.isPinned = !note.isPinned;
  await note.save();
  await note.populate('subject', 'name code color');

  return sendSuccess(res, {
    message: note.isPinned ? 'Pinned to top.' : 'Unpinned.',
    data: { note },
  });
});

export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) throw ApiError.notFound('Study resource not found.');
  deleteStoredFile(note.file?.filename);
  return sendSuccess(res, { message: 'Study resource deleted.' });
});

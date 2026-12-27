import { Announcement, Notification, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { escapeRegex } from '../utils/dateUtils.js';

export const listAnnouncements = asyncHandler(async (req, res) => {
  const { category, search = '' } = req.query;
  const filter = {};

  if (category && ['academic', 'exam', 'holiday', 'event', 'urgent'].includes(category)) {
    filter.category = category;
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { content: rx }, { department: rx }];
  }

  const announcements = await Announcement.find(filter)
    .sort({ pinned: -1, createdAt: -1 })
    .limit(100);

  return sendSuccess(res, {
    message: 'Announcements loaded.',
    data: {
      announcements,
      notice:
        'Items badged "Demo Notice" are created via the demo faculty interface and are not official college circulars.',
    },
  });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  // Demo admin mode lets logged-in evaluators test faculty notice publishing,
  // while clearly flagging non-official notices as demo announcements.
  const isOfficial = req.user.role === 'admin' && req.body.sourceLabel === 'official';

  const announcement = await Announcement.create({
    author: req.user._id,
    authorName: isOfficial
      ? req.user.name
      : `${req.user.name} (Demo Admin)`,
    title: req.body.title,
    content: req.body.content,
    category: req.body.category || 'academic',
    department: req.body.department || 'All Departments',
    semester: req.body.semester || 'All Semesters',
    pinned: Boolean(req.body.pinned),
    isDemo: !isOfficial,
    sourceLabel: isOfficial ? 'official' : 'demo',
    expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
  });

  // Notify users about new urgent or pinned announcements
  if (announcement.category === 'urgent' || announcement.pinned) {
    const users = await User.find({}, '_id').limit(200).lean();
    if (users.length > 0) {
      await Notification.insertMany(
        users.map((u) => ({
          user: u._id,
          title: `${announcement.isDemo ? '[Demo] ' : ''}Notice: ${announcement.title}`,
          message: announcement.content.slice(0, 140),
          type: 'announcement',
          priority: announcement.category === 'urgent' ? 'high' : 'medium',
          link: '/announcements',
        }))
      );
    }
  }

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Announcement published.',
    data: { announcement },
  });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) throw ApiError.notFound('Announcement not found.');

  // Only the creator or an admin can edit
  if (String(announcement.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw ApiError.forbidden('Only the author or an admin can edit this announcement.');
  }

  for (const field of ['title', 'content', 'category', 'department', 'semester', 'pinned']) {
    if (req.body[field] !== undefined) announcement[field] = req.body[field];
  }
  if (req.body.expiresAt !== undefined) {
    announcement.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
  }

  await announcement.save();
  return sendSuccess(res, {
    message: 'Announcement updated.',
    data: { announcement },
  });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) throw ApiError.notFound('Announcement not found.');

  if (String(announcement.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw ApiError.forbidden('Only the author or an admin can delete this announcement.');
  }

  await announcement.deleteOne();
  return sendSuccess(res, { message: 'Announcement deleted.' });
});

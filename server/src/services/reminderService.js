import { Assignment, Exam, Homework, Notification, Practical, Reminder, User } from '../models/index.js';
import env from '../config/env.js';
import { addDays, endOfDay, startOfDay } from '../utils/dateUtils.js';
import { sendReminderEmail } from './emailService.js';

let schedulerTimer = null;

export async function createNotificationIfUnique({
  user,
  title,
  message,
  type = 'system',
  priority = 'medium',
  link = '/dashboard',
  dedupeKey = null,
}) {
  if (dedupeKey) {
    const existing = await Notification.findOne({ user, dedupeKey });
    if (existing) return existing;
  }

  return Notification.create({
    user,
    title,
    message,
    type,
    priority,
    link,
    dedupeKey,
  });
}

export async function generateUserDigestNotifications(userId) {
  const now = new Date();
  const todayKey = now.toISOString().split('T')[0];
  const tomorrowEnd = endOfDay(addDays(now, 1));
  const todayStart = startOfDay(now);

  const [overdueAssignments, dueSoonAssignments, upcomingExams, overdueHomework, overduePracticals] =
    await Promise.all([
      Assignment.find({ user: userId, status: { $ne: 'submitted' }, deadline: { $lt: now } }).limit(5),
      Assignment.find({
        user: userId,
        status: { $ne: 'submitted' },
        deadline: { $gte: now, $lte: tomorrowEnd },
      }).limit(5),
      Exam.find({
        user: userId,
        examDate: { $gte: todayStart, $lte: addDays(now, 3) },
      }).limit(3),
      Homework.countDocuments({ user: userId, status: { $ne: 'completed' }, dueDate: { $lt: now } }),
      Practical.countDocuments({
        user: userId,
        status: { $ne: 'completed' },
        submissionDeadline: { $lt: now },
      }),
    ]);

  const created = [];

  if (overdueAssignments.length > 0 || overdueHomework > 0 || overduePracticals > 0) {
    const parts = [];
    if (overdueAssignments.length) parts.push(`${overdueAssignments.length} assignment(s)`);
    if (overdueHomework) parts.push(`${overdueHomework} homework item(s)`);
    if (overduePracticals) parts.push(`${overduePracticals} practical(s)`);

    const n = await createNotificationIfUnique({
      user: userId,
      title: 'Overdue academic tasks need attention',
      message: `You have ${parts.join(', ')} past due.`,
      type: 'overdue',
      priority: 'high',
      link: '/assignments?overdue=true',
      dedupeKey: `overdue-${todayKey}`,
    });
    created.push(n);
  }

  for (const a of dueSoonAssignments) {
    const n = await createNotificationIfUnique({
      user: userId,
      title: `Deadline approaching: ${a.title}`,
      message: `Submission due on ${new Date(a.deadline).toLocaleString()}.`,
      type: 'deadline',
      priority: 'high',
      link: '/assignments',
      dedupeKey: `assignment-due-${a._id}-${todayKey}`,
    });
    created.push(n);
  }

  for (const e of upcomingExams) {
    const n = await createNotificationIfUnique({
      user: userId,
      title: `Upcoming ${e.type}: ${e.title}`,
      message: `Scheduled for ${new Date(e.examDate).toLocaleDateString()} at ${e.startTime || 'TBD'}.`,
      type: 'exam',
      priority: 'high',
      link: '/exams',
      dedupeKey: `exam-soon-${e._id}-${todayKey}`,
    });
    created.push(n);
  }

  return {
    overdueCount: overdueAssignments.length + overdueHomework + overduePracticals,
    dueSoonCount: dueSoonAssignments.length,
    upcomingExamsCount: upcomingExams.length,
    notificationsGenerated: created.length,
  };
}

export async function processDueReminders() {
  const now = new Date();
  const dueReminders = await Reminder.find({
    status: 'active',
    remindAt: { $lte: now },
  }).limit(50);

  for (const rem of dueReminders) {
    const user = await User.findById(rem.user);
    if (!user) {
      rem.status = 'dismissed';
      await rem.save();
      continue;
    }

    if (rem.channel === 'in_app' || rem.channel === 'both') {
      await Notification.create({
        user: user._id,
        title: rem.title,
        message: rem.description || 'Scheduled academic reminder is due now.',
        type: 'reminder',
        priority: 'medium',
        link:
          rem.relatedType === 'assignment'
            ? '/assignments'
            : rem.relatedType === 'exam'
            ? '/exams'
            : rem.relatedType === 'practical' || rem.relatedType === 'homework'
            ? '/homework-practicals'
            : '/reminders',
      });
    }

    if ((rem.channel === 'email' || rem.channel === 'both') && user.notificationPrefs?.email) {
      await sendReminderEmail({
        to: user.email,
        name: user.name,
        title: rem.title,
        description: rem.description,
        remindAt: rem.remindAt,
      });
    }

    rem.lastTriggeredAt = now;
    if (rem.interval === 'daily') {
      rem.remindAt = addDays(rem.remindAt, 1);
    } else if (rem.interval === 'weekly') {
      rem.remindAt = addDays(rem.remindAt, 7);
    } else {
      rem.status = 'triggered';
    }
    await rem.save();
  }

  return dueReminders.length;
}

export function startReminderScheduler() {
  if (!env.enableReminderScheduler || env.isTest || schedulerTimer) return;
  schedulerTimer = setInterval(() => {
    processDueReminders().catch((err) => {
      console.error('[scheduler] Error processing reminders:', err.message);
    });
  }, env.reminderCheckIntervalMs);
  schedulerTimer.unref?.();
}

export function stopReminderScheduler() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

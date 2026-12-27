import { Assignment, Exam, Homework, Practical, Reminder } from '../models/index.js';

const TYPE_COLORS = {
  assignment: '#4F46E5',
  exam: '#7C3AED',
  internal: '#8B5CF6',
  quiz: '#A855F7',
  homework: '#2563EB',
  practical: '#0891B2',
  reminder: '#F59E0B',
};

export async function buildCalendarEvents(userId, { types = [], subject } = {}) {
  const activeTypes = types.length > 0
    ? new Set(types)
    : new Set(['assignment', 'exam', 'homework', 'practical', 'reminder']);

  const subFilter = subject ? { subject } : {};

  const [assignments, exams, homework, practicals, reminders] = await Promise.all([
    activeTypes.has('assignment')
      ? Assignment.find({ user: userId, ...subFilter }).populate('subject', 'name code color')
      : [],
    activeTypes.has('exam')
      ? Exam.find({ user: userId, ...subFilter }).populate('subject', 'name code color')
      : [],
    activeTypes.has('homework')
      ? Homework.find({ user: userId, ...subFilter }).populate('subject', 'name code color')
      : [],
    activeTypes.has('practical')
      ? Practical.find({ user: userId, ...subFilter }).populate('subject', 'name code color')
      : [],
    activeTypes.has('reminder') && !subject
      ? Reminder.find({ user: userId, status: { $ne: 'dismissed' } })
      : [],
  ]);

  const events = [];

  for (const a of assignments) {
    const overdue = a.status !== 'submitted' && new Date(a.deadline) < new Date();
    events.push({
      id: `assignment-${a._id}`,
      title: a.title,
      start: a.deadline,
      allDay: false,
      color: overdue ? '#EF4444' : a.status === 'submitted' ? '#10B981' : TYPE_COLORS.assignment,
      extendedProps: {
        kind: 'assignment',
        recordId: a._id,
        subject: a.subject?.name || '',
        code: a.subject?.code || '',
        status: a.status,
        priority: a.priority,
        overdue,
        link: '/assignments',
      },
    });
  }

  for (const e of exams) {
    events.push({
      id: `exam-${e._id}`,
      title: `${e.type.toUpperCase()}: ${e.title}`,
      start: e.examDate,
      allDay: false,
      color: TYPE_COLORS[e.type] || TYPE_COLORS.exam,
      extendedProps: {
        kind: 'exam',
        examType: e.type,
        recordId: e._id,
        subject: e.subject?.name || '',
        code: e.subject?.code || '',
        venue: e.venue,
        startTime: e.startTime,
        status: e.prepStatus,
        syllabusProgress: e.syllabusProgress,
        link: '/exams',
      },
    });
  }

  for (const h of homework) {
    const overdue = h.status !== 'completed' && new Date(h.dueDate) < new Date();
    events.push({
      id: `homework-${h._id}`,
      title: `HW: ${h.title}`,
      start: h.dueDate,
      allDay: false,
      color: overdue ? '#EF4444' : h.status === 'completed' ? '#10B981' : TYPE_COLORS.homework,
      extendedProps: {
        kind: 'homework',
        recordId: h._id,
        subject: h.subject?.name || '',
        code: h.subject?.code || '',
        status: h.status,
        priority: h.priority,
        overdue,
        link: '/homework-practicals',
      },
    });
  }

  for (const p of practicals) {
    const overdue = p.status !== 'completed' && new Date(p.submissionDeadline) < new Date();
    events.push({
      id: `practical-${p._id}`,
      title: `Lab: ${p.title}`,
      start: p.submissionDeadline,
      allDay: false,
      color: overdue ? '#EF4444' : p.status === 'completed' ? '#10B981' : TYPE_COLORS.practical,
      extendedProps: {
        kind: 'practical',
        recordId: p._id,
        subject: p.subject?.name || '',
        code: p.subject?.code || '',
        status: p.status,
        experimentProgress: p.experimentProgress,
        overdue,
        link: '/homework-practicals',
      },
    });
  }

  for (const r of reminders) {
    events.push({
      id: `reminder-${r._id}`,
      title: `⏰ ${r.title}`,
      start: r.remindAt,
      allDay: false,
      color: TYPE_COLORS.reminder,
      extendedProps: {
        kind: 'reminder',
        recordId: r._id,
        status: r.status,
        interval: r.interval,
        description: r.description,
        link: '/reminders',
      },
    });
  }

  return events;
}

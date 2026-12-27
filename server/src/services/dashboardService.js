import {
  Announcement,
  Assignment,
  Attendance,
  Exam,
  Homework,
  Notification,
  Practical,
  StudySession,
} from '../models/index.js';
import { addDays, endOfDay, formatISODate, startOfDay, startOfWeek } from '../utils/dateUtils.js';

export async function buildDashboardData(user) {
  const userId = user._id;
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now);
  const nextWeekEnd = endOfDay(addDays(now, 14));

  const [
    assignments,
    exams,
    homework,
    practicals,
    attendance,
    sessions,
    notifications,
    announcements,
  ] = await Promise.all([
    Assignment.find({ user: userId }).populate('subject', 'name code color').sort({ deadline: 1 }),
    Exam.find({ user: userId }).populate('subject', 'name code color').sort({ examDate: 1 }),
    Homework.find({ user: userId }).populate('subject', 'name code color').sort({ dueDate: 1 }),
    Practical.find({ user: userId }).populate('subject', 'name code color').sort({ submissionDeadline: 1 }),
    Attendance.find({ user: userId }).populate('subject', 'name code color'),
    StudySession.find({ user: userId, date: { $gte: weekStart } }).lean(),
    Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(6),
    Announcement.find({}).sort({ pinned: -1, createdAt: -1 }).limit(4),
  ]);

  const totalAssignments = assignments.length;
  const completedAssignments = assignments.filter((a) => a.status === 'submitted').length;
  const pendingAssignments = assignments.filter((a) => a.status !== 'submitted').length;
  const overdueAssignments = assignments.filter((a) => a.status !== 'submitted' && new Date(a.deadline) < now);
  const overdueHomework = homework.filter((h) => h.status !== 'completed' && new Date(h.dueDate) < now);
  const overduePracticals = practicals.filter(
    (p) => p.status !== 'completed' && new Date(p.submissionDeadline) < now
  );

  const upcomingExams = exams.filter((e) => e.type === 'semester' && new Date(e.examDate) >= todayStart);
  const upcomingTests = exams.filter(
    (e) => (e.type === 'internal' || e.type === 'quiz') && new Date(e.examDate) >= todayStart
  );

  // Today's schedule items
  const todaySchedule = [
    ...assignments
      .filter((a) => new Date(a.deadline) >= todayStart && new Date(a.deadline) <= todayEnd)
      .map((a) => ({
        id: a._id,
        kind: 'assignment',
        title: a.title,
        subject: a.subject?.name || 'General',
        color: a.subject?.color || '#4F46E5',
        time: a.deadline,
        status: a.status,
        link: '/assignments',
      })),
    ...exams
      .filter((e) => new Date(e.examDate) >= todayStart && new Date(e.examDate) <= todayEnd)
      .map((e) => ({
        id: e._id,
        kind: 'exam',
        title: e.title,
        subject: e.subject?.name || 'General',
        color: e.subject?.color || '#7C3AED',
        time: e.examDate,
        meta: e.startTime,
        status: e.prepStatus,
        link: '/exams',
      })),
    ...homework
      .filter((h) => new Date(h.dueDate) >= todayStart && new Date(h.dueDate) <= todayEnd)
      .map((h) => ({
        id: h._id,
        kind: 'homework',
        title: h.title,
        subject: h.subject?.name || 'General',
        color: h.subject?.color || '#2563EB',
        time: h.dueDate,
        status: h.status,
        link: '/homework-practicals',
      })),
    ...practicals
      .filter(
        (p) =>
          new Date(p.submissionDeadline) >= todayStart &&
          new Date(p.submissionDeadline) <= todayEnd
      )
      .map((p) => ({
        id: p._id,
        kind: 'practical',
        title: p.title,
        subject: p.subject?.name || 'General',
        color: p.subject?.color || '#0891B2',
        time: p.submissionDeadline,
        status: p.status,
        link: '/homework-practicals',
      })),
  ].sort((a, b) => new Date(a.time) - new Date(b.time));

  // Upcoming deadlines (next 14 days)
  const upcomingDeadlines = [
    ...assignments
      .filter((a) => a.status !== 'submitted' && new Date(a.deadline) >= now && new Date(a.deadline) <= nextWeekEnd)
      .map((a) => ({
        id: a._id,
        kind: 'assignment',
        title: a.title,
        subject: a.subject?.name || 'General',
        color: a.subject?.color || '#4F46E5',
        date: a.deadline,
        priority: a.priority,
        link: '/assignments',
      })),
    ...exams
      .filter((e) => new Date(e.examDate) >= todayStart && new Date(e.examDate) <= nextWeekEnd)
      .map((e) => ({
        id: e._id,
        kind: e.type,
        title: e.title,
        subject: e.subject?.name || 'General',
        color: e.subject?.color || '#7C3AED',
        date: e.examDate,
        priority: 'high',
        link: '/exams',
      })),
    ...practicals
      .filter(
        (p) =>
          p.status !== 'completed' &&
          new Date(p.submissionDeadline) >= now &&
          new Date(p.submissionDeadline) <= nextWeekEnd
      )
      .map((p) => ({
        id: p._id,
        kind: 'practical',
        title: p.title,
        subject: p.subject?.name || 'General',
        color: p.subject?.color || '#0891B2',
        date: p.submissionDeadline,
        priority: 'medium',
        link: '/homework-practicals',
      })),
    ...homework
      .filter((h) => h.status !== 'completed' && new Date(h.dueDate) >= now && new Date(h.dueDate) <= nextWeekEnd)
      .map((h) => ({
        id: h._id,
        kind: 'homework',
        title: h.title,
        subject: h.subject?.name || 'General',
        color: h.subject?.color || '#2563EB',
        date: h.dueDate,
        priority: h.priority,
        link: '/homework-practicals',
      })),
  ]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 8);

  // Weekly progress chart (Mon–Sun)
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyMap = new Map();
  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i);
    weeklyMap.set(formatISODate(d), {
      day: dayNames[i],
      date: formatISODate(d),
      studyHours: 0,
      completedTasks: 0,
    });
  }

  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    const key = formatISODate(s.date);
    if (weeklyMap.has(key)) {
      const bucket = weeklyMap.get(key);
      bucket.studyHours = Number((bucket.studyHours + (s.durationMinutes || s.plannedMinutes || 0) / 60).toFixed(1));
    }
  }
  for (const a of assignments) {
    if (a.status === 'submitted' && a.submittedAt) {
      const key = formatISODate(a.submittedAt);
      if (weeklyMap.has(key)) weeklyMap.get(key).completedTasks += 1;
    }
  }
  for (const h of homework) {
    if (h.status === 'completed' && h.completedAt) {
      const key = formatISODate(h.completedAt);
      if (weeklyMap.has(key)) weeklyMap.get(key).completedTasks += 1;
    }
  }

  // Attendance health summary
  const lowAttendance = attendance
    .filter((a) => a.totalClasses > 0 && a.percentage < a.requiredPercentage)
    .map((a) => ({
      subject: a.subject?.name || 'Subject',
      code: a.subject?.code || '',
      percentage: a.percentage,
      required: a.requiredPercentage,
      classesNeeded: a.classesNeeded,
    }));

  const totalClasses = attendance.reduce((acc, a) => acc + a.totalClasses, 0);
  const attendedClasses = attendance.reduce((acc, a) => acc + a.attendedClasses, 0);

  return {
    kpis: {
      totalAssignments,
      pendingAssignments,
      completedAssignments,
      upcomingExams: upcomingExams.length,
      upcomingTests: upcomingTests.length,
      overdueTasks: overdueAssignments.length + overdueHomework.length + overduePracticals.length,
      overallAttendance: totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(1)) : 0,
      lowAttendanceCount: lowAttendance.length,
    },
    todaySchedule,
    upcomingDeadlines,
    weeklyProgress: Array.from(weeklyMap.values()),
    lowAttendance,
    notifications,
    announcements,
  };
}

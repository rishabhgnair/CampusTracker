import {
  Assignment,
  Attendance,
  Exam,
  Homework,
  Practical,
  StudySession,
  Subject,
} from '../models/index.js';
import { addDays, formatISODate, startOfDay, startOfWeek } from '../utils/dateUtils.js';

export async function buildAnalyticsData(userId) {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const fourWeeksAgo = startOfDay(addDays(now, -27));

  const [subjects, assignments, exams, homework, practicals, attendance, sessions] =
    await Promise.all([
      Subject.find({ user: userId }).sort({ name: 1 }).lean(),
      Assignment.find({ user: userId }).populate('subject', 'name code color'),
      Exam.find({ user: userId }).populate('subject', 'name code color').sort({ examDate: 1 }),
      Homework.find({ user: userId }),
      Practical.find({ user: userId }),
      Attendance.find({ user: userId }).populate('subject', 'name code color'),
      StudySession.find({ user: userId, date: { $gte: fourWeeksAgo } }).lean(),
    ]);

  // 1. Assignment status breakdown
  const assignmentBreakdown = [
    { name: 'Submitted', value: assignments.filter((a) => a.status === 'submitted').length, color: '#10B981' },
    { name: 'In Progress', value: assignments.filter((a) => a.status === 'in_progress').length, color: '#6366F1' },
    {
      name: 'Pending',
      value: assignments.filter((a) => a.status === 'pending' && new Date(a.deadline) >= now).length,
      color: '#F59E0B',
    },
    {
      name: 'Overdue',
      value: assignments.filter((a) => a.status !== 'submitted' && new Date(a.deadline) < now).length,
      color: '#EF4444',
    },
  ];

  // 2. Subject-wise workload
  const workloadMap = new Map();
  for (const s of subjects) {
    workloadMap.set(String(s._id), {
      subject: s.code || s.name.slice(0, 8),
      fullName: s.name,
      color: s.color,
      assignments: 0,
      exams: 0,
      homework: 0,
      practicals: 0,
      studyHours: 0,
    });
  }

  for (const a of assignments) {
    const key = String(a.subject?._id || a.subject);
    if (workloadMap.has(key)) workloadMap.get(key).assignments += 1;
  }
  for (const e of exams) {
    const key = String(e.subject?._id || e.subject);
    if (workloadMap.has(key)) workloadMap.get(key).exams += 1;
  }
  for (const h of homework) {
    const key = String(h.subject);
    if (workloadMap.has(key)) workloadMap.get(key).homework += 1;
  }
  for (const p of practicals) {
    const key = String(p.subject);
    if (workloadMap.has(key)) workloadMap.get(key).practicals += 1;
  }
  for (const s of sessions) {
    if (s.status !== 'completed' || !s.subject) continue;
    const key = String(s.subject);
    if (workloadMap.has(key)) {
      const w = workloadMap.get(key);
      w.studyHours = Number((w.studyHours + (s.durationMinutes || s.plannedMinutes || 0) / 60).toFixed(1));
    }
  }

  // 3. Weekly productivity (last 14 days)
  const dailyMap = new Map();
  for (let i = 13; i >= 0; i--) {
    const d = addDays(now, -i);
    const key = formatISODate(d);
    dailyMap.set(key, {
      date: key,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      studyHours: 0,
      completedTasks: 0,
    });
  }

  for (const s of sessions) {
    if (s.status !== 'completed') continue;
    const key = formatISODate(s.date);
    if (dailyMap.has(key)) {
      const b = dailyMap.get(key);
      b.studyHours = Number((b.studyHours + (s.durationMinutes || s.plannedMinutes || 0) / 60).toFixed(1));
    }
  }
  for (const a of assignments) {
    if (a.status === 'submitted' && a.submittedAt) {
      const key = formatISODate(a.submittedAt);
      if (dailyMap.has(key)) dailyMap.get(key).completedTasks += 1;
    }
  }
  for (const h of homework) {
    if (h.status === 'completed' && h.completedAt) {
      const key = formatISODate(h.completedAt);
      if (dailyMap.has(key)) dailyMap.get(key).completedTasks += 1;
    }
  }

  // 4. Exam preparation progress
  const examPrep = exams.slice(0, 8).map((e) => ({
    title: e.title.length > 22 ? `${e.title.slice(0, 22)}…` : e.title,
    fullTitle: e.title,
    subject: e.subject?.code || '',
    type: e.type,
    progress: e.syllabusProgress,
    completedTopics: e.syllabusItems.filter((i) => i.completed).length,
    totalTopics: e.syllabusItems.length,
    examDate: e.examDate,
  }));

  // 5. Attendance statistics
  const attendanceStats = attendance.map((a) => ({
    subject: a.subject?.code || 'SUB',
    fullName: a.subject?.name || 'Subject',
    percentage: a.percentage,
    required: a.requiredPercentage,
    attended: a.attendedClasses,
    total: a.totalClasses,
    standing: a.standing,
  }));

  // Summary KPIs
  const totalStudyMinutesThisWeek = sessions
    .filter((s) => s.status === 'completed' && new Date(s.date) >= weekStart)
    .reduce((acc, s) => acc + (s.durationMinutes || s.plannedMinutes || 0), 0);

  const avgExamPrep =
    exams.length > 0
      ? Math.round(exams.reduce((acc, e) => acc + e.syllabusProgress, 0) / exams.length)
      : 0;

  const assignmentCompletionRate =
    assignments.length > 0
      ? Math.round(
          (assignments.filter((a) => a.status === 'submitted').length / assignments.length) * 100
        )
      : 0;

  const totalClasses = attendance.reduce((acc, a) => acc + a.totalClasses, 0);
  const attendedClasses = attendance.reduce((acc, a) => acc + a.attendedClasses, 0);

  return {
    summary: {
      assignmentCompletionRate,
      weeklyStudyHours: Number((totalStudyMinutesThisWeek / 60).toFixed(1)),
      avgExamPrep,
      overallAttendance:
        totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(1)) : 0,
      totalSubjects: subjects.length,
      totalTasks: assignments.length + homework.length + practicals.length,
    },
    assignmentBreakdown,
    subjectWorkload: Array.from(workloadMap.values()),
    weeklyProductivity: Array.from(dailyMap.values()),
    examPrep,
    attendanceStats,
  };
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type UserRole = 'student' | 'admin';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type AssignmentStatus = 'pending' | 'in_progress' | 'submitted';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type ExamType = 'semester' | 'internal' | 'quiz';
export type PrepStatus = 'not_started' | 'in_progress' | 'ready' | 'completed';
export type ReminderInterval = 'once' | 'daily' | 'weekly';
export type ReminderChannel = 'in_app' | 'email' | 'both';
export type ResourceType = 'pdf' | 'document' | 'slides' | 'link' | 'note';
export type AnnouncementCategory = 'academic' | 'exam' | 'holiday' | 'event' | 'urgent';

export interface NotificationPrefs {
  inApp: boolean;
  email: boolean;
  browser: boolean;
  dailySummary: boolean;
  overdueAlerts: boolean;
  examAlerts: boolean;
  defaultLeadMinutes: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  college: string;
  branch: string;
  semester: number;
  enrollmentNo: string;
  bio: string;
  avatarColor: string;
  theme: ThemeMode;
  attendanceThreshold: number;
  notificationPrefs: NotificationPrefs;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface SubjectStats {
  assignmentsTotal: number;
  assignmentsPending: number;
  upcomingExams: number;
  notesCount: number;
  attendancePercentage: number | null;
}

export interface Subject {
  _id: string;
  name: string;
  code: string;
  faculty: string;
  credits: number;
  semester: number;
  color: string;
  description: string;
  stats?: SubjectStats;
}

export interface Attachment {
  _id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface Assignment {
  _id: string;
  subject: Subject;
  title: string;
  description: string;
  faculty: string;
  deadline: string;
  priority: Priority;
  status: AssignmentStatus;
  submittedAt?: string | null;
  submissionNote?: string;
  maxMarks?: number | null;
  attachments: Attachment[];
  isOverdue?: boolean;
  createdAt: string;
}

export interface SyllabusItem {
  _id?: string;
  topic: string;
  unit?: string;
  completed: boolean;
  completedAt?: string | null;
}

export interface Exam {
  _id: string;
  subject: Subject;
  title: string;
  type: ExamType;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  venue: string;
  totalMarks: number;
  prepStatus: PrepStatus;
  syllabusItems: SyllabusItem[];
  syllabusProgress: number;
  notes: string;
}

export interface Homework {
  _id: string;
  subject: Subject;
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: TaskStatus;
  completedAt?: string | null;
  isOverdue?: boolean;
}

export interface ExperimentItem {
  _id?: string;
  name: string;
  performed: boolean;
  recordWritten: boolean;
  completedAt?: string | null;
}

export interface Practical {
  _id: string;
  subject: Subject;
  title: string;
  experimentNo: string;
  labManualRef: string;
  description: string;
  submissionDeadline: string;
  fileSubmitted: boolean;
  fileSubmittedAt?: string | null;
  status: TaskStatus;
  experiments: ExperimentItem[];
  experimentProgress: number;
}

export interface AttendanceHistoryEntry {
  _id: string;
  date: string;
  status: 'present' | 'absent' | 'cancelled';
  note: string;
}

export interface AttendanceRecord {
  _id: string;
  subject: Subject;
  totalClasses: number;
  attendedClasses: number;
  requiredPercentage: number;
  percentage: number;
  standing: 'safe' | 'warning' | 'critical' | 'no_data';
  classesNeeded: number;
  classesCanMiss: number;
  source: 'student_entered';
  history: AttendanceHistoryEntry[];
}

export interface Note {
  _id: string;
  subject: Subject;
  title: string;
  description: string;
  topics: string[];
  resourceType: ResourceType;
  externalUrl: string;
  file?: {
    originalName: string;
    filename: string;
    mimeType: string;
    size: number;
  };
  isPinned: boolean;
  createdAt: string;
}

export interface StudySession {
  _id: string;
  subject?: Subject | null;
  title: string;
  date: string;
  plannedMinutes: number;
  durationMinutes: number;
  priority: 'low' | 'medium' | 'high';
  focusRating?: number | null;
  status: 'planned' | 'completed' | 'skipped';
  notes: string;
}

export interface StudyGoal {
  _id: string;
  subject?: Subject | null;
  title: string;
  scope: 'daily' | 'weekly';
  priority: 'low' | 'medium' | 'high';
  targetMinutes: number;
  completedMinutes: number;
  isRevisionItem: boolean;
  completed: boolean;
  dueDate?: string | null;
}

export interface Reminder {
  _id: string;
  title: string;
  description: string;
  remindAt: string;
  interval: ReminderInterval;
  channel: ReminderChannel;
  relatedType: 'assignment' | 'exam' | 'homework' | 'practical' | 'custom';
  status: 'active' | 'triggered' | 'dismissed';
  lastTriggeredAt?: string | null;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  type: 'deadline' | 'overdue' | 'reminder' | 'exam' | 'attendance' | 'announcement' | 'system';
  priority: 'low' | 'medium' | 'high';
  link: string;
  read: boolean;
  createdAt: string;
}

export interface Announcement {
  _id: string;
  author: string;
  authorName: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  department: string;
  semester: string;
  pinned: boolean;
  isDemo: boolean;
  sourceLabel: 'demo' | 'official';
  expiresAt?: string | null;
  createdAt: string;
}

export interface DashboardData {
  kpis: {
    totalAssignments: number;
    pendingAssignments: number;
    completedAssignments: number;
    upcomingExams: number;
    upcomingTests: number;
    overdueTasks: number;
    overallAttendance: number;
    lowAttendanceCount: number;
  };
  todaySchedule: Array<{
    id: string;
    kind: string;
    title: string;
    subject: string;
    color: string;
    time: string;
    meta?: string;
    status: string;
    link: string;
  }>;
  upcomingDeadlines: Array<{
    id: string;
    kind: string;
    title: string;
    subject: string;
    color: string;
    date: string;
    priority: string;
    link: string;
  }>;
  weeklyProgress: Array<{
    day: string;
    date: string;
    studyHours: number;
    completedTasks: number;
  }>;
  lowAttendance: Array<{
    subject: string;
    code: string;
    percentage: number;
    required: number;
    classesNeeded: number;
  }>;
  notifications: AppNotification[];
  announcements: Announcement[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  allDay: boolean;
  color: string;
  extendedProps: {
    kind: 'assignment' | 'exam' | 'homework' | 'practical' | 'reminder';
    examType?: ExamType;
    recordId: string;
    subject?: string;
    code?: string;
    venue?: string;
    startTime?: string;
    status?: string;
    priority?: string;
    overdue?: boolean;
    syllabusProgress?: number;
    experimentProgress?: number;
    interval?: string;
    description?: string;
    link: string;
  };
}

export interface AnalyticsData {
  summary: {
    assignmentCompletionRate: number;
    weeklyStudyHours: number;
    avgExamPrep: number;
    overallAttendance: number;
    totalSubjects: number;
    totalTasks: number;
  };
  assignmentBreakdown: Array<{ name: string; value: number; color: string }>;
  subjectWorkload: Array<{
    subject: string;
    fullName: string;
    color: string;
    assignments: number;
    exams: number;
    homework: number;
    practicals: number;
    studyHours: number;
  }>;
  weeklyProductivity: Array<{
    date: string;
    label: string;
    studyHours: number;
    completedTasks: number;
  }>;
  examPrep: Array<{
    title: string;
    fullTitle: string;
    subject: string;
    type: ExamType;
    progress: number;
    completedTopics: number;
    totalTopics: number;
    examDate: string;
  }>;
  attendanceStats: Array<{
    subject: string;
    fullName: string;
    percentage: number;
    required: number;
    attended: number;
    total: number;
    standing: string;
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

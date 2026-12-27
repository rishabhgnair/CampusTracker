import api, { buildDownloadUrl } from './client';
import type {
  AnalyticsData,
  Announcement,
  ApiResponse,
  AppNotification,
  Assignment,
  AttendanceRecord,
  CalendarEvent,
  DashboardData,
  Exam,
  Homework,
  Note,
  Practical,
  Reminder,
  StudyGoal,
  StudySession,
  Subject,
  User,
} from '../types';

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    college?: string;
    branch?: string;
    semester?: number;
    enrollmentNo?: string;
  }) => api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', payload),

  login: (payload: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', payload),

  logout: () => api.post<ApiResponse<null>>('/auth/logout'),

  me: () => api.get<ApiResponse<{ user: User }>>('/auth/me'),

  forgotPassword: (email: string) =>
    api.post<ApiResponse<{ emailSent: boolean; devResetToken: string | null }>>(
      '/auth/forgot-password',
      { email }
    ),

  resetPassword: (payload: { token: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/reset-password', payload),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    api.put<ApiResponse<null>>('/auth/change-password', payload),
};

export const userApi = {
  getProfile: () => api.get<ApiResponse<{ user: User }>>('/users/profile'),
  updateProfile: (payload: Partial<User>) =>
    api.put<ApiResponse<{ user: User }>>('/users/profile', payload),
  updatePreferences: (payload: {
    theme?: User['theme'];
    attendanceThreshold?: number;
    notificationPrefs?: Partial<User['notificationPrefs']>;
  }) => api.put<ApiResponse<{ user: User }>>('/users/preferences', payload),
  deleteAccount: () => api.delete<ApiResponse<null>>('/users/account'),
};

export const subjectApi = {
  list: () => api.get<ApiResponse<{ subjects: Subject[] }>>('/subjects'),
  create: (payload: Partial<Subject>) =>
    api.post<ApiResponse<{ subject: Subject }>>('/subjects', payload),
  update: (id: string, payload: Partial<Subject>) =>
    api.put<ApiResponse<{ subject: Subject }>>(`/subjects/${id}`, payload),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/subjects/${id}`),
};

export const assignmentApi = {
  list: (params?: Record<string, string | number | undefined>) =>
    api.get<
      ApiResponse<{
        assignments: Assignment[];
        summary: {
          total: number;
          pending: number;
          inProgress: number;
          submitted: number;
          overdue: number;
        };
      }>
    >('/assignments', { params }),
  create: (formData: FormData) =>
    api.post<ApiResponse<{ assignment: Assignment }>>('/assignments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: string, formData: FormData) =>
    api.put<ApiResponse<{ assignment: Assignment }>>(`/assignments/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  submit: (id: string, submissionNote = '') =>
    api.post<ApiResponse<{ assignment: Assignment }>>(`/assignments/${id}/submit`, {
      submissionNote,
    }),
  deleteAttachment: (id: string, attachmentId: string) =>
    api.delete<ApiResponse<{ assignment: Assignment }>>(
      `/assignments/${id}/attachments/${attachmentId}`
    ),
  attachmentDownloadUrl: (id: string, attachmentId: string) =>
    buildDownloadUrl(`/assignments/${id}/attachments/${attachmentId}/download`),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/assignments/${id}`),
};

export const examApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<ApiResponse<{ exams: Exam[] }>>('/exams', { params }),
  create: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ exam: Exam }>>('/exams', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ exam: Exam }>>(`/exams/${id}`, payload),
  addSyllabusItem: (id: string, payload: { topic: string; unit?: string }) =>
    api.post<ApiResponse<{ exam: Exam }>>(`/exams/${id}/syllabus`, payload),
  toggleSyllabusItem: (id: string, itemId: string) =>
    api.patch<ApiResponse<{ exam: Exam }>>(`/exams/${id}/syllabus/${itemId}/toggle`),
  deleteSyllabusItem: (id: string, itemId: string) =>
    api.delete<ApiResponse<{ exam: Exam }>>(`/exams/${id}/syllabus/${itemId}`),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/exams/${id}`),
};

export const homeworkApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<ApiResponse<{ homework: Homework[] }>>('/homework', { params }),
  create: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ homework: Homework }>>('/homework', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ homework: Homework }>>(`/homework/${id}`, payload),
  toggle: (id: string) =>
    api.patch<ApiResponse<{ homework: Homework }>>(`/homework/${id}/toggle`),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/homework/${id}`),
};

export const practicalApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<ApiResponse<{ practicals: Practical[] }>>('/practicals', { params }),
  create: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ practical: Practical }>>('/practicals', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ practical: Practical }>>(`/practicals/${id}`, payload),
  toggleExperiment: (id: string, expId: string, field: 'performed' | 'recordWritten') =>
    api.patch<ApiResponse<{ practical: Practical }>>(
      `/practicals/${id}/experiments/${expId}/toggle`,
      { field }
    ),
  toggleFileSubmitted: (id: string) =>
    api.patch<ApiResponse<{ practical: Practical }>>(`/practicals/${id}/file-submitted`),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/practicals/${id}`),
};

export const attendanceApi = {
  list: () =>
    api.get<
      ApiResponse<{
        records: AttendanceRecord[];
        summary: {
          totalSubjects: number;
          totalClasses: number;
          attendedClasses: number;
          overallPercentage: number;
          requiredThreshold: number;
          subjectsBelowThreshold: number;
          disclaimer: string;
        };
      }>
    >('/attendance'),
  upsert: (payload: {
    subject: string;
    totalClasses: number;
    attendedClasses: number;
    requiredPercentage?: number;
  }) => api.post<ApiResponse<{ record: AttendanceRecord }>>('/attendance', payload),
  update: (id: string, payload: Partial<AttendanceRecord>) =>
    api.put<ApiResponse<{ record: AttendanceRecord }>>(`/attendance/${id}`, payload),
  mark: (id: string, payload: { status: 'present' | 'absent' | 'cancelled'; note?: string }) =>
    api.post<ApiResponse<{ record: AttendanceRecord }>>(`/attendance/${id}/mark`, payload),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/attendance/${id}`),
};

export const noteApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<ApiResponse<{ notes: Note[] }>>('/notes', { params }),
  create: (formData: FormData) =>
    api.post<ApiResponse<{ note: Note }>>('/notes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id: string, formData: FormData) =>
    api.put<ApiResponse<{ note: Note }>>(`/notes/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  togglePin: (id: string) => api.patch<ApiResponse<{ note: Note }>>(`/notes/${id}/pin`),
  downloadUrl: (id: string) => buildDownloadUrl(`/notes/${id}/download`),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/notes/${id}`),
};

export const studyApi = {
  overview: () =>
    api.get<
      ApiResponse<{
        sessions: StudySession[];
        goals: StudyGoal[];
        summary: {
          todayMinutes: number;
          weekMinutes: number;
          completedSessions: number;
          plannedSessions: number;
          completedGoals: number;
          totalGoals: number;
          subjectBreakdown: Array<{ subjectId: string; name: string; color: string; minutes: number }>;
        };
      }>
    >('/study-sessions'),
  createSession: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ session: StudySession }>>('/study-sessions/sessions', payload),
  updateSession: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ session: StudySession }>>(`/study-sessions/sessions/${id}`, payload),
  removeSession: (id: string) => api.delete<ApiResponse<null>>(`/study-sessions/sessions/${id}`),
  createGoal: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ goal: StudyGoal }>>('/study-sessions/goals', payload),
  toggleGoal: (id: string) =>
    api.patch<ApiResponse<{ goal: StudyGoal }>>(`/study-sessions/goals/${id}/toggle`),
  removeGoal: (id: string) => api.delete<ApiResponse<null>>(`/study-sessions/goals/${id}`),
};

export const reminderApi = {
  list: (status?: string) =>
    api.get<ApiResponse<{ reminders: Reminder[] }>>('/reminders', {
      params: status ? { status } : undefined,
    }),
  dailySummary: () =>
    api.get<
      ApiResponse<{
        dueAssignments: Assignment[];
        overdueAssignments: Assignment[];
        upcomingExams: Exam[];
        dueHomework: Homework[];
        duePracticals: Practical[];
      }>
    >('/reminders/daily-summary'),
  scan: () => api.post<ApiResponse<Record<string, number>>>('/reminders/scan'),
  create: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ reminder: Reminder }>>('/reminders', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ reminder: Reminder }>>(`/reminders/${id}`, payload),
  snooze: (id: string, minutes = 60) =>
    api.post<ApiResponse<{ reminder: Reminder }>>(`/reminders/${id}/snooze`, { minutes }),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/reminders/${id}`),
};

export const notificationApi = {
  list: () =>
    api.get<ApiResponse<{ notifications: AppNotification[]; unreadCount: number }>>(
      '/notifications'
    ),
  markRead: (id: string) =>
    api.patch<ApiResponse<{ notification: AppNotification; unreadCount: number }>>(
      `/notifications/${id}/read`
    ),
  markAllRead: () =>
    api.patch<ApiResponse<{ unreadCount: number }>>('/notifications/read-all'),
  remove: (id: string) =>
    api.delete<ApiResponse<{ unreadCount: number }>>(`/notifications/${id}`),
};

export const announcementApi = {
  list: (params?: Record<string, string | undefined>) =>
    api.get<ApiResponse<{ announcements: Announcement[]; notice: string }>>('/announcements', {
      params,
    }),
  create: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<{ announcement: Announcement }>>('/announcements', payload),
  update: (id: string, payload: Record<string, unknown>) =>
    api.put<ApiResponse<{ announcement: Announcement }>>(`/announcements/${id}`, payload),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/announcements/${id}`),
};

export const dashboardApi = {
  get: () => api.get<ApiResponse<DashboardData>>('/dashboard'),
};

export const calendarApi = {
  events: (params?: { types?: string; subject?: string }) =>
    api.get<ApiResponse<{ events: CalendarEvent[] }>>('/calendar', { params }),
};

export const analyticsApi = {
  get: () => api.get<ApiResponse<AnalyticsData>>('/analytics'),
};

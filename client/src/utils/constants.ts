import { Priority } from '../types';

export const SUBJECT_COLORS = [
  '#4F46E5', // Indigo
  '#7C3AED', // Violet
  '#2563EB', // Blue
  '#0891B2', // Cyan
  '#059669', // Emerald
  '#D97706', // Amber
  '#E11D48', // Rose
  '#475569', // Slate
];

export const PRIORITY_STYLES: Record<Priority, { label: string; className: string }> = {
  low: {
    label: 'Low',
    className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  medium: {
    label: 'Medium',
    className: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  },
  high: {
    label: 'High',
    className: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  urgent: {
    label: 'Urgent',
    className: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
};

export const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  submitted: {
    label: 'Submitted',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  not_started: {
    label: 'Not Started',
    className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  ready: {
    label: 'Exam Ready',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  active: {
    label: 'Active',
    className: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  triggered: {
    label: 'Triggered',
    className: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  },
  dismissed: {
    label: 'Dismissed',
    className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  },
};

export const ANNOUNCEMENT_CATEGORIES: Record<string, { label: string; className: string }> = {
  academic: { label: 'Academic', className: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
  exam: { label: 'Exam', className: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
  holiday: { label: 'Holiday', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
  event: { label: 'Event', className: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
  urgent: { label: 'Urgent', className: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
};

export const CALENDAR_TYPE_META = [
  { key: 'assignment', label: 'Assignments', color: '#4F46E5' },
  { key: 'exam', label: 'Exams & Quizzes', color: '#7C3AED' },
  { key: 'homework', label: 'Homework', color: '#2563EB' },
  { key: 'practical', label: 'Practicals', color: '#0891B2' },
  { key: 'reminder', label: 'Reminders', color: '#F59E0B' },
];

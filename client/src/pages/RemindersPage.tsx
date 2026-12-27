import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Clock,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { reminderApi } from '../api/services';
import { Assignment, Exam, Homework, Practical, Reminder, ReminderChannel, ReminderInterval } from '../types';
import { STATUS_STYLES } from '../utils/constants';
import { formatDateTime, formatRelativeDeadline, getErrorMessage, toDatetimeLocal } from '../utils/formatters';
import { useBrowserNotifications } from '../hooks/useBrowserNotifications';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingSkeleton,
  Modal,
  PageHeader,
  Select,
  Textarea,
} from '../components/ui';

export const RemindersPage: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [summary, setSummary] = useState<{
    dueAssignments: Assignment[];
    overdueAssignments: Assignment[];
    upcomingExams: Exam[];
    dueHomework: Homework[];
    duePracticals: Practical[];
  }>({
    dueAssignments: [],
    overdueAssignments: [],
    upcomingExams: [],
    dueHomework: [],
    duePracticals: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    remindAt: toDatetimeLocal(new Date(Date.now() + 2 * 3600 * 1000)),
    interval: 'once' as ReminderInterval,
    channel: 'in_app' as ReminderChannel,
    relatedType: 'custom',
  });
  const [saving, setSaving] = useState(false);

  const { supported, permission, requestPermission, sendBrowserNotification } =
    useBrowserNotifications();
  const { refreshNotifications } = useNotifications();
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const [rRes, sRes] = await Promise.all([
        reminderApi.list(),
        reminderApi.dailySummary(),
      ]);
      setReminders(rRes.data.data.reminders);
      setSummary(sRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleScan = async () => {
    setScanning(true);
    try {
      await reminderApi.scan();
      await Promise.all([load(), refreshNotifications()]);
      showToast({ type: 'success', title: 'Alerts synced', message: 'Daily digest & overdue alerts updated.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Scan failed', message: getErrorMessage(err) });
    } finally {
      setScanning(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await reminderApi.create({
        ...form,
        remindAt: new Date(form.remindAt).toISOString(),
      });
      showToast({ type: 'success', title: 'Reminder scheduled' });
      setModalOpen(false);
      setForm({
        title: '',
        description: '',
        remindAt: toDatetimeLocal(new Date(Date.now() + 2 * 3600 * 1000)),
        interval: 'once',
        channel: 'in_app',
        relatedType: 'custom',
      });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleSnooze = async (id: string) => {
    try {
      await reminderApi.snooze(id, 60);
      showToast({ type: 'info', title: 'Snoozed for 1 hour' });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await reminderApi.update(id, { status: 'dismissed' });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await reminderApi.remove(id);
      setReminders((prev) => prev.filter((r) => r._id !== id));
      showToast({ type: 'info', title: 'Reminder deleted' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    }
  };

  const handleEnableBrowser = async () => {
    const res = await requestPermission();
    if (res === 'granted') {
      sendBrowserNotification('CampusTrack Alerts Enabled', {
        body: 'You will now receive browser notifications for upcoming deadlines.',
      });
      showToast({ type: 'success', title: 'Browser notifications enabled' });
    } else {
      showToast({ type: 'warning', title: 'Permission not granted', message: 'Check your browser site settings.' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminders & Alerts"
        subtitle="Custom reminders, daily upcoming task summaries, overdue alerts, and browser notification settings."
        actions={
          <>
            <Button
              variant="outline"
              isLoading={scanning}
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={handleScan}
            >
              Scan Overdue
            </Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
              New Reminder
            </Button>
          </>
        }
      />

      {/* Browser Permission Card */}
      <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Browser Push Notifications
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {!supported
                ? 'Your browser does not support desktop notifications.'
                : permission === 'granted'
                ? 'Enabled! CampusTrack can surface alerts while this app is open.'
                : permission === 'denied'
                ? 'Blocked by browser settings. Enable notifications in your site permissions.'
                : 'Enable desktop alerts so you never miss an approaching deadline.'}
            </p>
          </div>
        </div>
        {supported && permission !== 'granted' && permission !== 'denied' && (
          <Button size="sm" variant="outline" onClick={handleEnableBrowser}>
            Enable Alerts
          </Button>
        )}
        {supported && permission === 'granted' && (
          <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Active
          </Badge>
        )}
      </Card>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Custom Reminders List */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Scheduled Reminders ({reminders.length})
            </h2>
            {reminders.length === 0 ? (
              <EmptyState
                icon={<BellRing className="w-6 h-6" />}
                title="No custom reminders"
                description="Schedule one-time, daily, or weekly reminders for assignments, exams, or revision blocks."
                actionLabel="Create Reminder"
                onAction={() => setModalOpen(true)}
              />
            ) : (
              <div className="space-y-3">
                {reminders.map((r) => {
                  const sStyle = STATUS_STYLES[r.status];
                  return (
                    <Card key={r._id} padding="md" className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className={sStyle?.className}>{sStyle?.label}</Badge>
                            <Badge className="capitalize">{r.interval}</Badge>
                            <Badge className="capitalize bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                              {r.channel.replace('_', ' ')}
                            </Badge>
                          </div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {r.title}
                          </h3>
                          {r.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {r.description}
                            </p>
                          )}
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {formatDateTime(r.remindAt)} ({formatRelativeDeadline(r.remindAt)})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDelete(r._id)}
                          aria-label="Delete reminder"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {r.status === 'active' && (
                        <div className="flex gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <Button size="sm" variant="outline" onClick={() => handleSnooze(r._id)}>
                            Snooze 1h
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDismiss(r._id)}>
                            Dismiss
                          </Button>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Daily Upcoming Task Summary */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Daily Upcoming Summary
            </h2>

            {summary.overdueAssignments.length > 0 && (
              <Card padding="md" className="border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-2">
                <p className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 uppercase">
                  <AlertTriangle className="w-4 h-4" />
                  Overdue Assignments ({summary.overdueAssignments.length})
                </p>
                {summary.overdueAssignments.map((a) => (
                  <div key={a._id} className="text-xs text-rose-800 dark:text-rose-200 flex justify-between gap-2">
                    <span className="truncate font-medium">{a.title}</span>
                    <span className="shrink-0 opacity-75">{formatRelativeDeadline(a.deadline)}</span>
                  </div>
                ))}
              </Card>
            )}

            <Card padding="md" className="space-y-3">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                Due in Next 48 Hours
              </p>
              {summary.dueAssignments.length === 0 &&
              summary.dueHomework.length === 0 &&
              summary.duePracticals.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nothing urgent due in the next 48 hours!
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {summary.dueAssignments.map((a) => (
                    <li key={a._id} className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        [Assignment] {a.title}
                      </span>
                      <span className="text-slate-400 shrink-0">{formatRelativeDeadline(a.deadline)}</span>
                    </li>
                  ))}
                  {summary.dueHomework.map((h) => (
                    <li key={h._id} className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        [Homework] {h.title}
                      </span>
                      <span className="text-slate-400 shrink-0">{formatRelativeDeadline(h.dueDate)}</span>
                    </li>
                  ))}
                  {summary.duePracticals.map((p) => (
                    <li key={p._id} className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        [Lab] {p.title}
                      </span>
                      <span className="text-slate-400 shrink-0">
                        {formatRelativeDeadline(p.submissionDeadline)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card padding="md" className="space-y-2.5">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                Exams Within 7 Days ({summary.upcomingExams.length})
              </p>
              {summary.upcomingExams.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No exams scheduled in the next 7 days.
                </p>
              ) : (
                summary.upcomingExams.map((ex) => (
                  <div key={ex._id} className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {ex.title}
                    </span>
                    <span className="text-violet-600 dark:text-violet-400 font-semibold shrink-0">
                      {formatRelativeDeadline(ex.examDate)}
                    </span>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Reminder" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Reminder Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Revise Graph Algorithms Unit 3"
          />
          <Textarea
            label="Details (optional)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            label="Remind Date & Time"
            type="datetime-local"
            required
            value={form.remindAt}
            onChange={(e) => setForm({ ...form, remindAt: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Repeat Interval"
              value={form.interval}
              onChange={(e) => setForm({ ...form, interval: e.target.value as ReminderInterval })}
              options={[
                { value: 'once', label: 'One-time' },
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
            />
            <Select
              label="Delivery Channel"
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value as ReminderChannel })}
              options={[
                { value: 'in_app', label: 'In-App' },
                { value: 'email', label: 'Email (SMTP)' },
                { value: 'both', label: 'In-App + Email' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Schedule</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

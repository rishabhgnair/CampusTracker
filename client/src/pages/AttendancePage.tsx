import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Plus,
  UserCheck,
  UserMinus,
  UserX,
} from 'lucide-react';
import { attendanceApi, subjectApi } from '../api/services';
import { AttendanceRecord, Subject } from '../types';
import { getErrorMessage } from '../utils/formatters';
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
  ProgressBar,
  Select,
  StatCard,
} from '../components/ui';

export const AttendancePage: React.FC = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [summary, setSummary] = useState({
    totalSubjects: 0,
    totalClasses: 0,
    attendedClasses: 0,
    overallPercentage: 0,
    requiredThreshold: 75,
    subjectsBelowThreshold: 0,
    disclaimer: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editModal, setEditModal] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    totalClasses: '0',
    attendedClasses: '0',
    requiredPercentage: '75',
  });
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const [attRes, subRes] = await Promise.all([attendanceApi.list(), subjectApi.list()]);
      setRecords(attRes.data.data.records);
      setSummary(attRes.data.data.summary);
      setSubjects(subRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMark = async (id: string, status: 'present' | 'absent' | 'cancelled') => {
    try {
      const res = await attendanceApi.mark(id, { status });
      setRecords((prev) => prev.map((r) => (r._id === id ? res.data.data.record : r)));
      showToast({ type: status === 'absent' ? 'warning' : 'success', title: res.data.message });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const openUpsert = (rec?: AttendanceRecord) => {
    if (rec) {
      setForm({
        subject: rec.subject?._id || '',
        totalClasses: String(rec.totalClasses),
        attendedClasses: String(rec.attendedClasses),
        requiredPercentage: String(rec.requiredPercentage),
      });
    } else {
      setForm({
        subject: subjects[0]?._id || '',
        totalClasses: '0',
        attendedClasses: '0',
        requiredPercentage: String(summary.requiredThreshold || 75),
      });
    }
    setEditModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(form.totalClasses);
    const attended = Number(form.attendedClasses);
    if (attended > total) {
      showToast({ type: 'warning', title: 'Invalid numbers', message: 'Attended classes cannot exceed total classes.' });
      return;
    }
    setSaving(true);
    try {
      await attendanceApi.upsert({
        subject: form.subject,
        totalClasses: total,
        attendedClasses: attended,
        requiredPercentage: Number(form.requiredPercentage),
      });
      showToast({ type: 'success', title: 'Attendance record saved' });
      setEditModal(false);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Tracker"
        subtitle="Track subject-wise class attendance and monitor configurable college threshold warnings."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => openUpsert()}>
            Update / Add Record
          </Button>
        }
      />

      {/* Student-Entered Disclaimer */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/25 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-blue-900 dark:text-blue-200">
          <strong>Student-Entered Record Notice:</strong>{' '}
          {summary.disclaimer ||
            'All attendance figures shown here are manually entered by the student unless connected to an official college ERP source.'}
          {' '}You can change your default attendance requirement ({summary.requiredThreshold}%) anytime in Settings.
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall Attendance"
          value={`${summary.overallPercentage}%`}
          sublabel={`Target: ${summary.requiredThreshold}%`}
          icon={<UserCheck className="w-5 h-5" />}
          accent={
            summary.totalClasses === 0
              ? 'indigo'
              : summary.overallPercentage >= summary.requiredThreshold
              ? 'emerald'
              : 'rose'
          }
        />
        <StatCard
          label="Classes Attended"
          value={summary.attendedClasses}
          sublabel={`of ${summary.totalClasses} total`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          label="Tracked Subjects"
          value={summary.totalSubjects}
          icon={<UserCheck className="w-5 h-5" />}
          accent="violet"
        />
        <StatCard
          label="Below Threshold"
          value={summary.subjectsBelowThreshold}
          sublabel={summary.subjectsBelowThreshold > 0 ? 'Needs attention' : 'All safe'}
          icon={<AlertTriangle className="w-5 h-5" />}
          accent={summary.subjectsBelowThreshold > 0 ? 'amber' : 'emerald'}
        />
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<UserCheck className="w-6 h-6" />}
          title="No attendance records yet"
          description="Add a subject or update your attended and total classes to start tracking."
          actionLabel="Add Record"
          onAction={() => openUpsert()}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {records.map((rec) => {
            const safe = rec.standing === 'safe';
            const warn = rec.standing === 'warning';
            const crit = rec.standing === 'critical';
            const barColor = safe
              ? 'bg-emerald-500'
              : warn
              ? 'bg-amber-500'
              : crit
              ? 'bg-rose-500'
              : 'bg-slate-400';

            return (
              <Card key={rec._id} padding="lg" className="flex flex-col space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      {rec.subject && <Badge dotColor={rec.subject.color}>{rec.subject.code}</Badge>}
                      <Badge className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 text-[10px]">
                        Student-Entered
                      </Badge>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                      {rec.subject?.name || 'Subject'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openUpsert(rec)}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    Edit
                  </button>
                </div>

                <div className="flex items-end justify-between">
                  <div>
                    <p
                      className={`text-3xl font-extrabold tabular-nums ${
                        safe
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : warn
                          ? 'text-amber-600 dark:text-amber-400'
                          : crit
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {rec.percentage}%
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {rec.attendedClasses} / {rec.totalClasses} classes • Req {rec.requiredPercentage}%
                    </p>
                  </div>
                  <Badge
                    className={
                      safe
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : warn
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : crit
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }
                  >
                    {safe ? 'Safe' : warn ? 'Warning' : crit ? 'Critical' : 'No Data'}
                  </Badge>
                </div>

                <ProgressBar value={rec.percentage} colorClass={barColor} />

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {rec.totalClasses === 0 ? (
                    'Use quick-mark buttons below to begin logging lectures.'
                  ) : safe ? (
                    <>
                      You can safely miss up to <strong>{rec.classesCanMiss}</strong> upcoming class
                      {rec.classesCanMiss === 1 ? '' : 'es'}.
                    </>
                  ) : (
                    <span className="text-rose-600 dark:text-rose-400 font-medium">
                      Attend the next <strong>{rec.classesNeeded}</strong> consecutive class
                      {rec.classesNeeded === 1 ? '' : 'es'} to reach {rec.requiredPercentage}%.
                    </span>
                  )}
                </p>

                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="!bg-emerald-50 !text-emerald-700 hover:!bg-emerald-100 dark:!bg-emerald-950/50 dark:!text-emerald-300"
                    leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                    onClick={() => handleMark(rec._id, 'present')}
                  >
                    Present
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="!bg-rose-50 !text-rose-700 hover:!bg-rose-100 dark:!bg-rose-950/50 dark:!text-rose-300"
                    leftIcon={<UserX className="w-3.5 h-3.5" />}
                    onClick={() => handleMark(rec._id, 'absent')}
                  >
                    Absent
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<UserMinus className="w-3.5 h-3.5" />}
                    onClick={() => handleMark(rec._id, 'cancelled')}
                  >
                    Off
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={editModal}
        onClose={() => setEditModal(false)}
        title="Update Attendance Record"
        subtitle="Enter self-reported class counts for this subject."
        size="sm"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Select
            label="Subject"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Select subject"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Attended Classes"
              type="number"
              min="0"
              required
              value={form.attendedClasses}
              onChange={(e) => setForm({ ...form, attendedClasses: e.target.value })}
            />
            <Input
              label="Total Classes"
              type="number"
              min="0"
              required
              value={form.totalClasses}
              onChange={(e) => setForm({ ...form, totalClasses: e.target.value })}
            />
          </div>
          <Input
            label="Required Percentage (%)"
            type="number"
            min="50"
            max="100"
            required
            value={form.requiredPercentage}
            onChange={(e) => setForm({ ...form, requiredPercentage: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Save Record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

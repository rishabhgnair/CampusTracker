import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Clock,
  Edit2,
  GraduationCap,
  MapPin,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { examApi, subjectApi } from '../api/services';
import { Exam, ExamType, PrepStatus, Subject } from '../types';
import { STATUS_STYLES } from '../utils/constants';
import { formatDate, getCountdownParts, getErrorMessage, toDateInput } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  LoadingSkeleton,
  Modal,
  PageHeader,
  ProgressBar,
  Select,
  Tabs,
  Textarea,
} from '../components/ui';

const CountdownBadge: React.FC<{ date: string; time?: string }> = ({ date, time }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 60000);
    return () => window.clearInterval(id);
  }, []);
  void tick;
  const cd = getCountdownParts(date, time);
  if (cd.expired) {
    return <Badge className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">Completed / Past</Badge>;
  }
  const urgent = cd.days <= 3;
  return (
    <Badge
      className={
        urgent
          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 tabular-nums'
          : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 tabular-nums'
      }
    >
      <Clock className="w-3 h-3" />
      {cd.days > 0 ? `${cd.days}d ${cd.hours}h left` : `${cd.hours}h ${cd.minutes}m left`}
    </Badge>
  );
};

const EMPTY_FORM = {
  subject: '',
  title: '',
  type: 'semester' as ExamType,
  examDate: '',
  startTime: '09:30',
  durationMinutes: '180',
  venue: '',
  totalMarks: '100',
  prepStatus: 'not_started' as PrepStatus,
  notes: '',
};

export const ExamsPage: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [newTopics, setNewTopics] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const [examRes, subRes] = await Promise.all([
        examApi.list(typeFilter !== 'all' ? { type: typeFilter } : undefined),
        subjectApi.list(),
      ]);
      setExams(examRes.data.data.exams);
      setSubjects(subRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      subject: subjects[0]?._id || '',
      examDate: toDateInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    });
    setModalOpen(true);
  };

  const openEdit = (ex: Exam) => {
    setEditing(ex);
    setForm({
      subject: ex.subject?._id || '',
      title: ex.title,
      type: ex.type,
      examDate: toDateInput(ex.examDate),
      startTime: ex.startTime || '09:30',
      durationMinutes: String(ex.durationMinutes || 180),
      venue: ex.venue || '',
      totalMarks: String(ex.totalMarks || 100),
      prepStatus: ex.prepStatus,
      notes: ex.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject) {
      showToast({ type: 'warning', title: 'Select a subject' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        examDate: new Date(form.examDate).toISOString(),
        durationMinutes: Number(form.durationMinutes),
        totalMarks: Number(form.totalMarks),
      };
      if (editing) {
        await examApi.update(editing._id, payload);
        showToast({ type: 'success', title: 'Exam updated' });
      } else {
        await examApi.create(payload);
        showToast({ type: 'success', title: 'Examination scheduled' });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Could not save exam', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleAddTopic = async (examId: string) => {
    const topic = (newTopics[examId] || '').trim();
    if (!topic) return;
    try {
      const res = await examApi.addSyllabusItem(examId, { topic });
      setExams((prev) => prev.map((e) => (e._id === examId ? res.data.data.exam : e)));
      setNewTopics((prev) => ({ ...prev, [examId]: '' }));
    } catch (err) {
      showToast({ type: 'error', title: 'Could not add topic', message: getErrorMessage(err) });
    }
  };

  const handleToggleTopic = async (examId: string, itemId: string) => {
    try {
      const res = await examApi.toggleSyllabusItem(examId, itemId);
      setExams((prev) => prev.map((e) => (e._id === examId ? res.data.data.exam : e)));
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDeleteTopic = async (examId: string, itemId: string) => {
    try {
      const res = await examApi.deleteSyllabusItem(examId, itemId);
      setExams((prev) => prev.map((e) => (e._id === examId ? res.data.data.exam : e)));
    } catch (err) {
      showToast({ type: 'error', title: 'Remove failed', message: getErrorMessage(err) });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await examApi.remove(deleteTarget._id);
      showToast({ type: 'success', title: 'Exam deleted' });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examination Manager"
        subtitle="Track semester exams, internal tests, quizzes, countdowns, and syllabus checklists."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            Add Exam / Test
          </Button>
        }
      />

      <Tabs
        active={typeFilter}
        onChange={setTypeFilter}
        tabs={[
          { key: 'all', label: 'All Exams' },
          { key: 'semester', label: 'Semester Exams' },
          { key: 'internal', label: 'Internal Tests' },
          { key: 'quiz', label: 'Quizzes' },
        ]}
      />

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : exams.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-6 h-6" />}
          title="No examinations scheduled"
          description="Add upcoming semester exams, internal tests, or quizzes to track countdowns and syllabus progress."
          actionLabel="Schedule Exam"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {exams.map((ex) => {
            const prepStyle = STATUS_STYLES[ex.prepStatus];
            return (
              <Card key={ex._id} padding="lg" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {ex.subject && <Badge dotColor={ex.subject.color}>{ex.subject.code}</Badge>}
                      <Badge className="bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 capitalize">
                        {ex.type}
                      </Badge>
                      <Badge className={prepStyle?.className}>{prepStyle?.label}</Badge>
                      <CountdownBadge date={ex.examDate} time={ex.startTime} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {ex.title}
                    </h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>{formatDate(ex.examDate, 'EEE, MMM d, yyyy')} • {ex.startTime}</span>
                      <span>{ex.durationMinutes} min • {ex.totalMarks} marks</span>
                      {ex.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {ex.venue}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(ex)}
                      aria-label={`Edit ${ex.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(ex)}
                      aria-label={`Delete ${ex.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Syllabus Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span>Syllabus Preparation</span>
                    <span className="tabular-nums">
                      {ex.syllabusItems.filter((i) => i.completed).length}/{ex.syllabusItems.length} topics
                    </span>
                  </div>
                  <ProgressBar
                    value={ex.syllabusProgress}
                    showLabel
                    colorClass={
                      ex.syllabusProgress === 100
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                    }
                  />
                </div>

                {/* Syllabus Checklist */}
                <div className="space-y-1.5">
                  {ex.syllabusItems.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 group"
                    >
                      <button
                        type="button"
                        onClick={() => item._id && handleToggleTopic(ex._id, item._id)}
                        className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                      >
                        {item.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            item.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-700 dark:text-slate-200 font-medium'
                          }`}
                        >
                          {item.unit ? `[${item.unit}] ` : ''}
                          {item.topic}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => item._id && handleDeleteTopic(ex._id, item._id)}
                        className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                        aria-label="Remove topic"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newTopics[ex._id] || ''}
                      onChange={(e) => setNewTopics((p) => ({ ...p, [ex._id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTopic(ex._id))}
                      placeholder="Add syllabus topic..."
                      className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                    <Button size="sm" variant="secondary" onClick={() => handleAddTopic(ex._id)}>
                      Add
                    </Button>
                  </div>
                </div>

                {ex.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic border-t border-slate-100 dark:border-slate-800 pt-3">
                    Note: {ex.notes}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Examination' : 'Schedule Examination'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Choose subject"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
            <Select
              label="Exam Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ExamType })}
              options={[
                { value: 'semester', label: 'Semester Exam' },
                { value: 'internal', label: 'Internal Test' },
                { value: 'quiz', label: 'Quiz' },
              ]}
            />
          </div>
          <Input
            label="Exam Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. DSA End-Semester Examination"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-2">
              <Input
                label="Exam Date"
                type="date"
                required
                value={form.examDate}
                onChange={(e) => setForm({ ...form, examDate: e.target.value })}
              />
            </div>
            <Input
              label="Start Time"
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
            <Input
              label="Duration (min)"
              type="number"
              min="10"
              max="480"
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Venue / Room"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Hall 204"
            />
            <Input
              label="Total Marks"
              type="number"
              min="1"
              value={form.totalMarks}
              onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
            />
            <Select
              label="Preparation Status"
              value={form.prepStatus}
              onChange={(e) => setForm({ ...form, prepStatus: e.target.value as PrepStatus })}
              options={[
                { value: 'not_started', label: 'Not Started' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'ready', label: 'Exam Ready' },
                { value: 'completed', label: 'Completed' },
              ]}
            />
          </div>
          <Textarea
            label="Revision Notes (optional)"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Important chapters, formula sheets, or instructions..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>
              {editing ? 'Save Changes' : 'Schedule Exam'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Examination?"
        description={`Remove "${deleteTarget?.title}" and its syllabus checklist?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

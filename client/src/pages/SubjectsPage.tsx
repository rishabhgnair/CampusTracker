import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Edit2, Plus, Trash2, Users } from 'lucide-react';
import { subjectApi } from '../api/services';
import { Subject } from '../types';
import { SUBJECT_COLORS } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';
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
  Select,
  Textarea,
} from '../components/ui';

const EMPTY_FORM = {
  name: '',
  code: '',
  faculty: '',
  credits: '3',
  semester: '1',
  color: '#4F46E5',
  description: '',
};

export const SubjectsPage: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await subjectApi.list();
      setSubjects(res.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (sub: Subject) => {
    setEditing(sub);
    setForm({
      name: sub.name,
      code: sub.code,
      faculty: sub.faculty || '',
      credits: String(sub.credits || 3),
      semester: String(sub.semester || 1),
      color: sub.color || '#4F46E5',
      description: sub.description || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        credits: Number(form.credits),
        semester: Number(form.semester),
      };
      if (editing) {
        await subjectApi.update(editing._id, payload);
        showToast({ type: 'success', title: 'Subject updated' });
      } else {
        await subjectApi.create(payload);
        showToast({ type: 'success', title: 'Subject added', message: 'Attendance tracker initialized automatically.' });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Could not save subject', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subjectApi.remove(deleteTarget._id);
      showToast({ type: 'success', title: 'Subject deleted' });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Organize your semester courses, faculty details, credits, and workload."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            Add Subject
          </Button>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="No subjects added yet"
          description="Add your current semester courses to link assignments, exams, attendance, and study notes."
          actionLabel="Add your first subject"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {subjects.map((sub) => (
            <Card key={sub._id} hoverable padding="none" className="overflow-hidden flex flex-col">
              <div className="h-2" style={{ backgroundColor: sub.color }} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge dotColor={sub.color}>{sub.code}</Badge>
                    <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {sub.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(sub)}
                      aria-label={`Edit ${sub.name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(sub)}
                      aria-label={`Delete ${sub.name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {sub.faculty && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {sub.faculty}
                  </p>
                )}

                {sub.description && (
                  <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {sub.description}
                  </p>
                )}

                <div className="mt-auto pt-4 grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 mt-4 text-center">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {sub.stats?.assignmentsPending ?? 0}
                    </p>
                    <p className="text-[10px] text-slate-500">Pending</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {sub.stats?.upcomingExams ?? 0}
                    </p>
                    <p className="text-[10px] text-slate-500">Exams</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {sub.stats?.attendancePercentage !== null &&
                      sub.stats?.attendancePercentage !== undefined
                        ? `${sub.stats.attendancePercentage}%`
                        : '—'}
                    </p>
                    <p className="text-[10px] text-slate-500">Attendance</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Semester {sub.semester}</span>
                  <span>{sub.credits} Credits • {sub.stats?.notesCount ?? 0} Notes</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Subject' : 'Add New Subject'}
        subtitle="Color-code subjects to visually spot deadlines across CampusTrack."
      >
        <form id="subject-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Subject Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Data Structures"
              />
            </div>
            <Input
              label="Code"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="CS501"
            />
          </div>
          <Input
            label="Faculty / Instructor"
            value={form.faculty}
            onChange={(e) => setForm({ ...form, faculty: e.target.value })}
            placeholder="Dr. Arjun Mehta"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Credits"
              value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })}
              options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} Credits` }))}
            />
            <Select
              label="Semester"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              options={Array.from({ length: 8 }, (_, i) => ({
                value: String(i + 1),
                label: `Semester ${i + 1}`,
              }))}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              Accent Color
            </p>
            <div className="flex flex-wrap gap-2.5">
              {SUBJECT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setForm({ ...form, color: hex })}
                  aria-label={`Select color ${hex}`}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    form.color === hex
                      ? 'scale-110 ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
          <Textarea
            label="Description (optional)"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Key syllabus topics or course notes..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>
              {editing ? 'Save Changes' : 'Add Subject'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Subject?"
        description={`Deleting "${deleteTarget?.name}" will also remove linked assignments, exams, homework, practicals, attendance, and notes for this subject.`}
        confirmLabel="Delete Subject"
      />
    </div>
  );
};

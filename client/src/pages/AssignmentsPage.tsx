import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit2,
  Paperclip,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { assignmentApi, subjectApi } from '../api/services';
import { Assignment, AssignmentStatus, Priority, Subject } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { PRIORITY_STYLES, STATUS_STYLES } from '../utils/constants';
import {
  formatBytes,
  formatDateTime,
  formatRelativeDeadline,
  getErrorMessage,
  toDatetimeLocal,
} from '../utils/formatters';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FileDropzone,
  Input,
  LoadingSkeleton,
  Modal,
  PageHeader,
  SearchInput,
  Select,
  StatCard,
  Textarea,
} from '../components/ui';

const EMPTY_FORM = {
  subject: '',
  title: '',
  description: '',
  faculty: '',
  deadline: '',
  priority: 'medium' as Priority,
  status: 'pending' as AssignmentStatus,
  maxMarks: '',
};

export const AssignmentsPage: React.FC = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    submitted: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & sorting
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [sortOrder, setSortOrder] = useState('asc');

  // Create/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  // Submit confirmation modal
  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { showToast } = useToast();

  const loadSubjects = useCallback(async () => {
    const res = await subjectApi.list();
    setSubjects(res.data.data.subjects);
  }, []);

  const loadAssignments = useCallback(async () => {
    setError('');
    try {
      const res = await assignmentApi.list({
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        subject: subjectFilter || undefined,
        sortBy,
        sortOrder,
      });
      setAssignments(res.data.data.assignments);
      setSummary(res.data.data.summary);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, subjectFilter, sortBy, sortOrder]);

  useEffect(() => {
    loadSubjects().catch(() => {});
  }, [loadSubjects]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      subject: subjects[0]?._id || '',
      faculty: subjects[0]?.faculty || '',
      deadline: toDatetimeLocal(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)),
    });
    setFiles([]);
    setModalOpen(true);
  };

  const openEdit = (a: Assignment) => {
    setEditing(a);
    setForm({
      subject: a.subject?._id || '',
      title: a.title,
      description: a.description || '',
      faculty: a.faculty || '',
      deadline: toDatetimeLocal(a.deadline),
      priority: a.priority,
      status: a.status,
      maxMarks: a.maxMarks !== null && a.maxMarks !== undefined ? String(a.maxMarks) : '',
    });
    setFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject) {
      showToast({ type: 'warning', title: 'Select a subject first' });
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('subject', form.subject);
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('faculty', form.faculty.trim());
      fd.append('deadline', new Date(form.deadline).toISOString());
      fd.append('priority', form.priority);
      fd.append('status', form.status);
      if (form.maxMarks !== '') fd.append('maxMarks', form.maxMarks);
      files.forEach((f) => fd.append('attachments', f));

      if (editing) {
        await assignmentApi.update(editing._id, fd);
        showToast({ type: 'success', title: 'Assignment updated' });
      } else {
        await assignmentApi.create(fd);
        showToast({ type: 'success', title: 'Assignment created' });
      }
      setModalOpen(false);
      await loadAssignments();
    } catch (err) {
      showToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!submitTarget) return;
    setSubmitting(true);
    try {
      await assignmentApi.submit(submitTarget._id, submissionNote);
      showToast({
        type: 'success',
        title: 'Assignment submitted!',
        message: `"${submitTarget.title}" marked as submitted.`,
      });
      setSubmitTarget(null);
      setSubmissionNote('');
      await loadAssignments();
    } catch (err) {
      showToast({ type: 'error', title: 'Submit failed', message: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await assignmentApi.remove(deleteTarget._id);
      showToast({ type: 'success', title: 'Assignment deleted' });
      setDeleteTarget(null);
      await loadAssignments();
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveAttachment = async (assignmentId: string, attachmentId: string) => {
    try {
      await assignmentApi.deleteAttachment(assignmentId, attachmentId);
      showToast({ type: 'info', title: 'Attachment removed' });
      await loadAssignments();
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignment Manager"
        subtitle="Manage submissions, attachments, priorities, and deadlines across every subject."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            New Assignment
          </Button>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <StatCard label="Total" value={summary.total} icon={<ClipboardCheck className="w-5 h-5" />} accent="indigo" />
        <StatCard label="Pending" value={summary.pending} icon={<ClipboardCheck className="w-5 h-5" />} accent="amber" />
        <StatCard label="In Progress" value={summary.inProgress} icon={<ClipboardCheck className="w-5 h-5" />} accent="blue" />
        <StatCard label="Submitted" value={summary.submitted} icon={<CheckCircle2 className="w-5 h-5" />} accent="emerald" />
        <StatCard label="Overdue" value={summary.overdue} icon={<ClipboardCheck className="w-5 h-5" />} accent="rose" />
      </div>

      {/* Filters Toolbar */}
      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search title, faculty..."
            className="lg:col-span-2"
          />
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            placeholder="All Subjects"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All Statuses"
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'submitted', label: 'Submitted' },
            ]}
          />
          <div className="flex gap-2">
            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              placeholder="Priority"
              options={[
                { value: 'urgent', label: 'Urgent' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
            />
            <Select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [f, o] = e.target.value.split(':');
                setSortBy(f);
                setSortOrder(o);
              }}
              options={[
                { value: 'deadline:asc', label: 'Due ↑' },
                { value: 'deadline:desc', label: 'Due ↓' },
                { value: 'createdAt:desc', label: 'Newest' },
                { value: 'title:asc', label: 'A–Z' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Assignments List */}
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadAssignments} />
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="w-6 h-6" />}
          title="No assignments found"
          description={
            subjects.length === 0
              ? 'Add a subject first, then create assignments to track every deadline.'
              : 'Create your first assignment or adjust your active filters.'
          }
          actionLabel={subjects.length === 0 ? 'Create Assignment' : 'New Assignment'}
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const overdue = a.status !== 'submitted' && new Date(a.deadline) < new Date();
            const pStyle = PRIORITY_STYLES[a.priority];
            const sStyle = STATUS_STYLES[a.status];
            return (
              <Card
                key={a._id}
                padding="md"
                className={`transition-all hover:border-indigo-200 dark:hover:border-indigo-900 ${
                  overdue ? 'border-l-4 border-l-rose-500' : ''
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {a.subject && (
                        <Badge dotColor={a.subject.color}>{a.subject.code}</Badge>
                      )}
                      <Badge className={sStyle?.className}>{sStyle?.label}</Badge>
                      <Badge className={pStyle?.className}>{pStyle?.label}</Badge>
                      {overdue && (
                        <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                          Overdue
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {a.title}
                    </h3>

                    {a.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {a.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        <strong className="text-slate-700 dark:text-slate-300">Deadline:</strong>{' '}
                        {formatDateTime(a.deadline)} ({formatRelativeDeadline(a.deadline)})
                      </span>
                      {a.faculty && <span>Faculty: {a.faculty}</span>}
                      {a.maxMarks ? <span>Marks: {a.maxMarks}</span> : null}
                    </div>

                    {a.submissionNote && a.status === 'submitted' && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg px-3 py-1.5 inline-block">
                        Submission note: {a.submissionNote}
                      </p>
                    )}

                    {a.attachments && a.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {a.attachments.map((att) => (
                          <div
                            key={att._id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs"
                          >
                            <Paperclip className="w-3 h-3 text-slate-400" />
                            <a
                              href={assignmentApi.attachmentDownloadUrl(a._id, att._id)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                            >
                              {att.originalName}
                              <span className="text-slate-400">({formatBytes(att.size)})</span>
                              <Download className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttachment(a._id, att._id)}
                              className="ml-1 text-slate-400 hover:text-rose-500"
                              aria-label={`Remove ${att.originalName}`}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0">
                    {a.status !== 'submitted' && (
                      <Button
                        size="sm"
                        leftIcon={<Send className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setSubmitTarget(a);
                          setSubmissionNote('');
                        }}
                      >
                        Mark Submitted
                      </Button>
                    )}
                    <div className="flex items-center gap-1.5 justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                        onClick={() => openEdit(a)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(a)}
                        aria-label={`Delete ${a.title}`}
                        className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Assignment' : 'Create Assignment'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => {
                const sub = subjects.find((s) => s._id === e.target.value);
                setForm({
                  ...form,
                  subject: e.target.value,
                  faculty: form.faculty || sub?.faculty || '',
                });
              }}
              placeholder="Choose subject"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
            <Input
              label="Faculty Name"
              value={form.faculty}
              onChange={(e) => setForm({ ...form, faculty: e.target.value })}
              placeholder="e.g. Dr. Arjun Mehta"
            />
          </div>

          <Input
            label="Assignment Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Graph Algorithms Problem Set"
          />

          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Guidelines, deliverables, or rubric notes..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Submission Deadline"
                type="datetime-local"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as AssignmentStatus })}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'in_progress', label: 'In Progress' },
                { value: 'submitted', label: 'Submitted' },
              ]}
            />
          </div>

          <Input
            label="Max Marks (optional)"
            type="number"
            min="0"
            max="500"
            value={form.maxMarks}
            onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
            placeholder="e.g. 25"
          />

          <FileDropzone
            files={files}
            onChange={setFiles}
            multiple
            label="Attach prompt sheets, PDFs, or drafts (up to 5 files, 10 MB each)"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              {editing ? 'Save Changes' : 'Create Assignment'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Submission Confirmation Modal */}
      <Modal
        open={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        title="Confirm Assignment Submission"
        subtitle={submitTarget?.title}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setSubmitTarget(null)}>Cancel</Button>
            <Button
              isLoading={submitting}
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={handleConfirmSubmit}
            >
              Confirm Submitted
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Ready to mark this assignment as submitted? You can optionally log a submission note or
            portal receipt reference below.
          </p>
          <Textarea
            label="Submission Note (optional)"
            rows={2}
            value={submissionNote}
            onChange={(e) => setSubmissionNote(e.target.value)}
            placeholder="e.g. Uploaded final PDF on LMS portal"
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Assignment?"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Attached files will also be removed.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

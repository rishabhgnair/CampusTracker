import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import { noteApi, subjectApi } from '../api/services';
import { Note, ResourceType, Subject } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate, getErrorMessage } from '../utils/formatters';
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
  Textarea,
} from '../components/ui';

export const NotesPage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    title: '',
    description: '',
    topics: '',
    resourceType: 'pdf' as ResourceType,
    externalUrl: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const [nRes, sRes] = await Promise.all([
        noteApi.list({
          search: debouncedSearch || undefined,
          subject: subjectFilter || undefined,
          resourceType: typeFilter || undefined,
        }),
        subjectApi.list(),
      ]);
      setNotes(nRes.data.data.notes);
      setSubjects(sRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, subjectFilter, typeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject) {
      showToast({ type: 'warning', title: 'Select a subject' });
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('subject', form.subject);
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('topics', form.topics);
      fd.append('resourceType', form.resourceType);
      if (form.externalUrl.trim()) fd.append('externalUrl', form.externalUrl.trim());
      if (files[0]) fd.append('file', files[0]);

      await noteApi.create(fd);
      showToast({ type: 'success', title: 'Resource saved' });
      setModalOpen(false);
      setForm({
        subject: subjects[0]?._id || '',
        title: '',
        description: '',
        topics: '',
        resourceType: 'pdf',
        externalUrl: '',
      });
      setFiles([]);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Upload failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (id: string) => {
    try {
      await noteApi.togglePin(id);
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await noteApi.remove(deleteTarget._id);
      showToast({ type: 'success', title: 'Resource deleted' });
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
        title="Notes & Study Resources"
        subtitle="Upload PDFs, lecture slides, links, and important topics organized by subject."
        actions={
          <Button
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
              setModalOpen(true);
            }}
          >
            Add Resource
          </Button>
        }
      />

      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search notes, topics..."
          />
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            placeholder="All Subjects"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            placeholder="All Resource Types"
            options={[
              { value: 'pdf', label: 'PDF' },
              { value: 'document', label: 'Document' },
              { value: 'slides', label: 'Slides' },
              { value: 'link', label: 'Web Link' },
              { value: 'note', label: 'Quick Note' },
            ]}
          />
        </div>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No study resources yet"
          description="Upload PDFs, attach cheat sheets, or bookmark helpful references for exam revision."
          actionLabel="Upload First Resource"
          onAction={() => {
            setForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {notes.map((n) => (
            <Card key={n._id} hoverable padding="lg" className="flex flex-col space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {n.subject && <Badge dotColor={n.subject.color}>{n.subject.code}</Badge>}
                  <Badge className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 uppercase text-[10px]">
                    {n.resourceType}
                  </Badge>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(n._id)}
                    aria-label={n.isPinned ? 'Unpin note' : 'Pin note'}
                    className={`p-1.5 rounded-lg transition-colors ${
                      n.isPinned
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(n)}
                    aria-label="Delete note"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {n.title}
                </h3>
                {n.description && (
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {n.description}
                  </p>
                )}
              </div>

              {n.topics && n.topics.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {n.topics.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">{formatDate(n.createdAt)}</span>
                <div className="flex items-center gap-2">
                  {n.file?.filename && (
                    <a
                      href={noteApi.downloadUrl(n._id)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download ({formatBytes(n.file.size)})
                    </a>
                  )}
                  {n.externalUrl && (
                    <a
                      href={n.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Link
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Study Resource" size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Choose subject"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
            <Select
              label="Resource Type"
              value={form.resourceType}
              onChange={(e) => setForm({ ...form, resourceType: e.target.value as ResourceType })}
              options={[
                { value: 'pdf', label: 'PDF Document' },
                { value: 'document', label: 'Word / Notes File' },
                { value: 'slides', label: 'Presentation Slides' },
                { value: 'link', label: 'External Web Link' },
                { value: 'note', label: 'Summary Note' },
              ]}
            />
          </div>
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Unit 3 Graph Algorithms Cheat Sheet"
          />
          <Textarea
            label="Description / Summary"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Key takeaways, formulas, or exam relevance..."
          />
          <Input
            label="Important Topics (comma separated)"
            value={form.topics}
            onChange={(e) => setForm({ ...form, topics: e.target.value })}
            placeholder="Dijkstra, MST, Topological Sort"
          />
          <Input
            label="External Reference URL (optional)"
            type="url"
            value={form.externalUrl}
            onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
            placeholder="https://..."
          />
          <FileDropzone
            files={files}
            onChange={setFiles}
            label="Upload PDF, DOCX, PPTX, or image note (max 10 MB)"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Save Resource</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Study Resource?"
        description={`Delete "${deleteTarget?.title}" permanently?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

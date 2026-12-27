import React, { useCallback, useEffect, useState } from 'react';
import { Info, Megaphone, Pin, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { announcementApi } from '../api/services';
import { Announcement, AnnouncementCategory } from '../types';
import { ANNOUNCEMENT_CATEGORIES } from '../utils/constants';
import { formatDateTime, getErrorMessage } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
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
  SearchInput,
  Select,
  Textarea,
} from '../components/ui';

export const AnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [demoAdminMode, setDemoAdminMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'academic' as AnnouncementCategory,
    department: 'All Departments',
    semester: 'All Semesters',
    pinned: false,
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await announcementApi.list({
        search: debouncedSearch || undefined,
        category: category || undefined,
      });
      setAnnouncements(res.data.data.announcements);
      setNotice(res.data.data.notice);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await announcementApi.create(form);
      showToast({
        type: 'success',
        title: 'Demo announcement published',
        message: 'Labeled as a Demo Notice to distinguish from official circulars.',
      });
      setModalOpen(false);
      setForm({
        title: '',
        content: '',
        category: 'academic',
        department: 'All Departments',
        semester: 'All Semesters',
        pinned: false,
      });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Publish failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await announcementApi.remove(deleteTarget._id);
      showToast({ type: 'info', title: 'Announcement removed' });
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
        title="Faculty Announcements"
        subtitle="Stay informed on academic circulars, exam schedules, and campus events."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDemoAdminMode((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                demoAdminMode
                  ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              Demo Admin Mode: {demoAdminMode ? 'ON' : 'OFF'}
            </button>
            {demoAdminMode && (
              <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
                Publish Demo Notice
              </Button>
            )}
          </div>
        }
      />

      {/* Demo vs Official Disclaimer */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <strong>Notice Distinction:</strong>{' '}
          {notice ||
            'Announcements badged "Demo Notice" are created using the interactive Demo Admin interface and are clearly separated from official college circulars.'}
        </p>
      </div>

      {/* Filters */}
      <Card padding="sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search notices or department..."
            className="sm:col-span-2"
          />
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="All Categories"
            options={[
              { value: 'academic', label: 'Academic' },
              { value: 'exam', label: 'Examination' },
              { value: 'urgent', label: 'Urgent' },
              { value: 'event', label: 'Event' },
              { value: 'holiday', label: 'Holiday' },
            ]}
          />
        </div>
      </Card>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : announcements.length === 0 ? (
        <EmptyState
          icon={<Megaphone className="w-6 h-6" />}
          title="No announcements found"
          description="Turn on Demo Admin Mode above to publish a sample faculty announcement."
        />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => {
            const cat = ANNOUNCEMENT_CATEGORIES[a.category];
            const canDelete =
              demoAdminMode && (a.author === user?._id || user?.role === 'admin');
            return (
              <Card
                key={a._id}
                padding="lg"
                className={`space-y-3 ${
                  a.pinned ? 'border-indigo-300 dark:border-indigo-800/80' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {a.pinned && (
                      <Badge className="bg-indigo-600 text-white">
                        <Pin className="w-3 h-3" /> Pinned
                      </Badge>
                    )}
                    <Badge
                      className={
                        a.isDemo
                          ? 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }
                    >
                      {a.isDemo ? 'Demo Notice' : 'Official College Notice'}
                    </Badge>
                    <Badge className={cat?.className}>{cat?.label || a.category}</Badge>
                    <Badge>{a.department}</Badge>
                    <Badge>{a.semester}</Badge>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(a)}
                      aria-label="Delete announcement"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{a.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {a.content}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>Posted by {a.authorName}</span>
                  <span>{formatDateTime(a.createdAt)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Demo Faculty Announcement"
        subtitle="Published items are automatically badged as Demo Notices."
        size="lg"
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            Demo Admin Interface: Notices created here are marked for demonstration.
          </div>
          <Input
            label="Announcement Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Semester V Practical Viva Schedule"
          />
          <Textarea
            label="Notice Content"
            required
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Write the announcement details..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as AnnouncementCategory })}
              options={[
                { value: 'academic', label: 'Academic' },
                { value: 'exam', label: 'Examination' },
                { value: 'urgent', label: 'Urgent' },
                { value: 'event', label: 'Event' },
                { value: 'holiday', label: 'Holiday' },
              ]}
            />
            <Input
              label="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <Input
              label="Target Semester"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Pin this announcement to top
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Publish Demo Notice</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Announcement?"
        description={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

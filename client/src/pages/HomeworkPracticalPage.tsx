import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  FlaskConical,
  NotebookPen,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { homeworkApi, practicalApi, subjectApi } from '../api/services';
import { Homework, Practical, Subject } from '../types';
import { PRIORITY_STYLES, STATUS_STYLES } from '../utils/constants';
import { formatDate, formatRelativeDeadline, getErrorMessage, toDateInput } from '../utils/formatters';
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
  Tabs,
  Textarea,
} from '../components/ui';

export const HomeworkPracticalPage: React.FC = () => {
  const [tab, setTab] = useState('homework');
  const [homework, setHomework] = useState<Homework[]>([]);
  const [practicals, setPracticals] = useState<Practical[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectFilter, setSubjectFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  // Homework modal
  const [hwModal, setHwModal] = useState(false);
  const [hwForm, setHwForm] = useState({
    subject: '',
    title: '',
    description: '',
    dueDate: toDateInput(new Date(Date.now() + 86400000)),
    priority: 'medium',
  });

  // Practical modal
  const [labModal, setLabModal] = useState(false);
  const [labForm, setLabForm] = useState({
    subject: '',
    title: '',
    experimentNo: '',
    labManualRef: '',
    description: '',
    submissionDeadline: toDateInput(new Date(Date.now() + 3 * 86400000)),
    experimentsText: '',
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [hwRes, labRes, subRes] = await Promise.all([
        homeworkApi.list(subjectFilter ? { subject: subjectFilter } : undefined),
        practicalApi.list(subjectFilter ? { subject: subjectFilter } : undefined),
        subjectApi.list(),
      ]);
      setHomework(hwRes.data.data.homework);
      setPracticals(labRes.data.data.practicals);
      setSubjects(subRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [subjectFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateHw = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await homeworkApi.create({
        ...hwForm,
        dueDate: new Date(hwForm.dueDate).toISOString(),
      });
      showToast({ type: 'success', title: 'Homework added' });
      setHwModal(false);
      setHwForm({
        subject: subjects[0]?._id || '',
        title: '',
        description: '',
        dueDate: toDateInput(new Date(Date.now() + 86400000)),
        priority: 'medium',
      });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHw = async (id: string) => {
    try {
      const res = await homeworkApi.toggle(id);
      setHomework((prev) => prev.map((h) => (h._id === id ? res.data.data.homework : h)));
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDeleteHw = async (id: string) => {
    try {
      await homeworkApi.remove(id);
      setHomework((prev) => prev.filter((h) => h._id !== id));
      showToast({ type: 'info', title: 'Homework removed' });
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    }
  };

  const handleCreateLab = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const experiments = labForm.experimentsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((name) => ({ name, performed: false, recordWritten: false }));
      await practicalApi.create({
        subject: labForm.subject,
        title: labForm.title,
        experimentNo: labForm.experimentNo,
        labManualRef: labForm.labManualRef,
        description: labForm.description,
        submissionDeadline: new Date(labForm.submissionDeadline).toISOString(),
        experiments,
      });
      showToast({ type: 'success', title: 'Practical added' });
      setLabModal(false);
      setLabForm({
        subject: subjects[0]?._id || '',
        title: '',
        experimentNo: '',
        labManualRef: '',
        description: '',
        submissionDeadline: toDateInput(new Date(Date.now() + 3 * 86400000)),
        experimentsText: '',
      });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleExp = async (
    practicalId: string,
    expId: string,
    field: 'performed' | 'recordWritten'
  ) => {
    try {
      const res = await practicalApi.toggleExperiment(practicalId, expId, field);
      setPracticals((prev) => prev.map((p) => (p._id === practicalId ? res.data.data.practical : p)));
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleToggleFile = async (practicalId: string) => {
    try {
      const res = await practicalApi.toggleFileSubmitted(practicalId);
      setPracticals((prev) => prev.map((p) => (p._id === practicalId ? res.data.data.practical : p)));
      showToast({ type: 'success', title: res.data.message });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDeleteLab = async (id: string) => {
    try {
      await practicalApi.remove(id);
      setPracticals((prev) => prev.filter((p) => p._id !== id));
      showToast({ type: 'info', title: 'Practical removed' });
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homework & Lab Practicals"
        subtitle="Manage daily homework tasks, experiment execution, lab records, and practical file deadlines."
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setHwForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
                setHwModal(true);
              }}
            >
              Add Homework
            </Button>
            <Button
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => {
                setLabForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
                setLabModal(true);
              }}
            >
              Add Practical
            </Button>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { key: 'homework', label: 'Daily Homework', count: homework.length },
            { key: 'practicals', label: 'Lab Practicals', count: practicals.length },
          ]}
        />
        <div className="w-full sm:w-60">
          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            placeholder="All Subjects"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : tab === 'homework' ? (
        homework.length === 0 ? (
          <EmptyState
            icon={<NotebookPen className="w-6 h-6" />}
            title="No homework items yet"
            description="Log daily practice exercises and reading tasks by subject."
            actionLabel="Add Homework"
            onAction={() => {
              setHwForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
              setHwModal(true);
            }}
          />
        ) : (
          <div className="space-y-3">
            {homework.map((h) => {
              const pStyle = PRIORITY_STYLES[h.priority];
              const completed = h.status === 'completed';
              const overdue = !completed && new Date(h.dueDate) < new Date();
              return (
                <Card key={h._id} padding="md" className="flex items-start justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => handleToggleHw(h._id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    {completed ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {h.subject && <Badge dotColor={h.subject.color}>{h.subject.code}</Badge>}
                        <Badge className={pStyle?.className}>{pStyle?.label}</Badge>
                        {overdue && (
                          <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                            Overdue
                          </Badge>
                        )}
                      </div>
                      <h3
                        className={`text-sm sm:text-base font-bold ${
                          completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {h.title}
                      </h3>
                      {h.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{h.description}</p>
                      )}
                      <p className="text-xs text-slate-400">
                        Due {formatDate(h.dueDate)} ({formatRelativeDeadline(h.dueDate)})
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteHw(h._id)}
                    aria-label="Delete homework"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Card>
              );
            })}
          </div>
        )
      ) : practicals.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="w-6 h-6" />}
          title="No lab practicals logged"
          description="Track experiment execution, journal write-ups, and practical file submission deadlines."
          actionLabel="Add Practical"
          onAction={() => {
            setLabForm((f) => ({ ...f, subject: f.subject || subjects[0]?._id || '' }));
            setLabModal(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {practicals.map((p) => {
            const sStyle = STATUS_STYLES[p.status];
            return (
              <Card key={p._id} padding="lg" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {p.subject && <Badge dotColor={p.subject.color}>{p.subject.code}</Badge>}
                      {p.experimentNo && <Badge>{p.experimentNo}</Badge>}
                      <Badge className={sStyle?.className}>{sStyle?.label}</Badge>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{p.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      File Deadline: {formatDate(p.submissionDeadline)} (
                      {formatRelativeDeadline(p.submissionDeadline)})
                      {p.labManualRef ? ` • ${p.labManualRef}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteLab(p._id)}
                    aria-label="Delete practical"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <ProgressBar
                  value={p.experimentProgress}
                  showLabel
                  colorClass={
                    p.experimentProgress === 100
                      ? 'bg-emerald-500'
                      : 'bg-gradient-to-r from-cyan-500 to-indigo-500'
                  }
                />

                {p.experiments.length > 0 && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-12 text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-2">
                      <span className="col-span-6">Experiment</span>
                      <span className="col-span-3 text-center">Performed</span>
                      <span className="col-span-3 text-center">Record</span>
                    </div>
                    {p.experiments.map((exp) => (
                      <div
                        key={exp._id}
                        className="grid grid-cols-12 items-center px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs"
                      >
                        <span className="col-span-6 pr-2 font-medium text-slate-700 dark:text-slate-200 truncate">
                          {exp.name}
                        </span>
                        <div className="col-span-3 flex justify-center">
                          <button
                            type="button"
                            onClick={() => exp._id && handleToggleExp(p._id, exp._id, 'performed')}
                            aria-label={`Toggle performed for ${exp.name}`}
                          >
                            {exp.performed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                        </div>
                        <div className="col-span-3 flex justify-center">
                          <button
                            type="button"
                            onClick={() => exp._id && handleToggleExp(p._id, exp._id, 'recordWritten')}
                            aria-label={`Toggle record written for ${exp.name}`}
                          >
                            {exp.recordWritten ? (
                              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Practical Journal / File
                  </span>
                  <Button
                    size="sm"
                    variant={p.fileSubmitted ? 'secondary' : 'primary'}
                    leftIcon={<FileCheck2 className="w-3.5 h-3.5" />}
                    onClick={() => handleToggleFile(p._id)}
                  >
                    {p.fileSubmitted ? 'File Submitted ✓' : 'Mark File Submitted'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Homework Modal */}
      <Modal open={hwModal} onClose={() => setHwModal(false)} title="Add Daily Homework">
        <form onSubmit={handleCreateHw} className="space-y-4">
          <Select
            label="Subject"
            required
            value={hwForm.subject}
            onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })}
            placeholder="Select subject"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <Input
            label="Homework Title"
            required
            value={hwForm.title}
            onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
            placeholder="e.g. Complete Chapter 4 exercises"
          />
          <Textarea
            label="Description"
            rows={2}
            value={hwForm.description}
            onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Due Date"
              type="date"
              required
              value={hwForm.dueDate}
              onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
            />
            <Select
              label="Priority"
              value={hwForm.priority}
              onChange={(e) => setHwForm({ ...hwForm, priority: e.target.value })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setHwModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Save Homework</Button>
          </div>
        </form>
      </Modal>

      {/* Practical Modal */}
      <Modal open={labModal} onClose={() => setLabModal(false)} title="Add Lab Practical" size="lg">
        <form onSubmit={handleCreateLab} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Subject"
              required
              value={labForm.subject}
              onChange={(e) => setLabForm({ ...labForm, subject: e.target.value })}
              placeholder="Select subject"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
            <Input
              label="Experiment / Lab No."
              value={labForm.experimentNo}
              onChange={(e) => setLabForm({ ...labForm, experimentNo: e.target.value })}
              placeholder="LAB-08"
            />
          </div>
          <Input
            label="Practical Title"
            required
            value={labForm.title}
            onChange={(e) => setLabForm({ ...labForm, title: e.target.value })}
            placeholder="e.g. SQL Triggers & Stored Procedures"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="File Submission Deadline"
              type="date"
              required
              value={labForm.submissionDeadline}
              onChange={(e) => setLabForm({ ...labForm, submissionDeadline: e.target.value })}
            />
            <Input
              label="Lab Manual Reference"
              value={labForm.labManualRef}
              onChange={(e) => setLabForm({ ...labForm, labManualRef: e.target.value })}
              placeholder="Manual pp. 42–49"
            />
          </div>
          <Textarea
            label="Experiments Checklist (one per line)"
            rows={4}
            value={labForm.experimentsText}
            onChange={(e) => setLabForm({ ...labForm, experimentsText: e.target.value })}
            placeholder={'BEFORE INSERT trigger\nGrade calculation procedure\nCursor iteration demo'}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setLabModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Save Practical</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

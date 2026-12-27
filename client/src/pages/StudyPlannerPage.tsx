import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckSquare,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Target,
  Timer,
  Trash2,
} from 'lucide-react';
import { studyApi, subjectApi } from '../api/services';
import { StudyGoal, StudySession, Subject } from '../types';
import { PRIORITY_STYLES } from '../utils/constants';
import { formatDate, formatMinutes, getErrorMessage } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  LoadingSkeleton,
  Modal,
  PageHeader,
  ProgressBar,
  Select,
  StatCard,
} from '../components/ui';

export const StudyPlannerPage: React.FC = () => {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [summary, setSummary] = useState({
    todayMinutes: 0,
    weekMinutes: 0,
    completedSessions: 0,
    plannedSessions: 0,
    completedGoals: 0,
    totalGoals: 0,
    subjectBreakdown: [] as Array<{ subjectId: string; name: string; color: string; minutes: number }>,
  });
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  // Live Pomodoro / Focus Timer
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [timerSubject, setTimerSubject] = useState('');

  // Modals
  const [sessionModal, setSessionModal] = useState(false);
  const [goalModal, setGoalModal] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    subject: '',
    plannedMinutes: '45',
    priority: 'medium',
    status: 'completed',
    notes: '',
  });
  const [goalForm, setGoalForm] = useState({
    title: '',
    subject: '',
    scope: 'daily',
    priority: 'medium',
    targetMinutes: '60',
    isRevisionItem: false,
  });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [oRes, sRes] = await Promise.all([studyApi.overview(), subjectApi.list()]);
      setSessions(oRes.data.data.sessions);
      setGoals(oRes.data.data.goals);
      setSummary(oRes.data.data.summary);
      setSubjects(sRes.data.data.subjects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showToast({
            type: 'success',
            title: 'Focus session complete! 🎉',
            message: `Logged ${timerMinutes} minutes ready to save.`,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMinutes, showToast]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleLogTimer = async () => {
    const elapsed = Math.max(1, Math.round((timerMinutes * 60 - secondsLeft) / 60) || timerMinutes);
    try {
      await studyApi.createSession({
        title: `Focus Session (${elapsed}m)`,
        subject: timerSubject || undefined,
        plannedMinutes: timerMinutes,
        durationMinutes: elapsed,
        status: 'completed',
      });
      setRunning(false);
      setSecondsLeft(timerMinutes * 60);
      showToast({ type: 'success', title: `Logged ${elapsed} minutes!` });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed to log', message: getErrorMessage(err) });
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studyApi.createSession({
        ...sessionForm,
        subject: sessionForm.subject || undefined,
        plannedMinutes: Number(sessionForm.plannedMinutes),
        durationMinutes: sessionForm.status === 'completed' ? Number(sessionForm.plannedMinutes) : 0,
      });
      showToast({ type: 'success', title: 'Study session saved' });
      setSessionModal(false);
      setSessionForm({ title: '', subject: '', plannedMinutes: '45', priority: 'medium', status: 'completed', notes: '' });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studyApi.createGoal({
        ...goalForm,
        subject: goalForm.subject || undefined,
        targetMinutes: Number(goalForm.targetMinutes),
      });
      showToast({ type: 'success', title: 'Goal added' });
      setGoalModal(false);
      setGoalForm({ title: '', subject: '', scope: 'daily', priority: 'medium', targetMinutes: '60', isRevisionItem: false });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleGoal = async (id: string) => {
    try {
      const res = await studyApi.toggleGoal(id);
      setGoals((prev) => prev.map((g) => (g._id === id ? res.data.data.goal : g)));
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      await studyApi.removeGoal(id);
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    }
  };

  const handleCompleteSession = async (s: StudySession) => {
    try {
      await studyApi.updateSession(s._id, {
        status: 'completed',
        durationMinutes: s.plannedMinutes,
      });
      showToast({ type: 'success', title: 'Session completed!' });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await studyApi.removeSession(id);
      setSessions((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    }
  };

  const maxMinutes = Math.max(60, ...summary.subjectBreakdown.map((b) => b.minutes));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Planner"
        subtitle="Daily & weekly study goals, focus timer, revision checklist, and subject-wise progress."
        actions={
          <>
            <Button variant="outline" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setGoalModal(true)}>
              New Goal
            </Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setSessionModal(true)}>
              Log Session
            </Button>
          </>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today" value={formatMinutes(summary.todayMinutes)} icon={<Flame className="w-5 h-5" />} accent="amber" />
        <StatCard label="This Week" value={formatMinutes(summary.weekMinutes)} icon={<Timer className="w-5 h-5" />} accent="indigo" />
        <StatCard label="Sessions Done" value={summary.completedSessions} sublabel={`${summary.plannedSessions} planned`} icon={<CheckSquare className="w-5 h-5" />} accent="emerald" />
        <StatCard label="Goals Completed" value={`${summary.completedGoals}/${summary.totalGoals}`} icon={<Target className="w-5 h-5" />} accent="violet" />
      </div>

      {/* Focus Timer + Subject Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2">
            {[25, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setRunning(false);
                  setTimerMinutes(m);
                  setSecondsLeft(m * 60);
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  timerMinutes === m
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="text-6xl font-extrabold tracking-tight gradient-text tabular-nums py-2">
            {mm}:{ss}
          </div>

          <div className="w-full max-w-xs">
            <Select
              value={timerSubject}
              onChange={(e) => setTimerSubject(e.target.value)}
              placeholder="General Study (Optional Subject)"
              options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              leftIcon={running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={() => setRunning((r) => !r)}
            >
              {running ? 'Pause' : 'Start Focus'}
            </Button>
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => {
                setRunning(false);
                setSecondsLeft(timerMinutes * 60);
              }}
            >
              Reset
            </Button>
            <Button variant="secondary" onClick={handleLogTimer}>
              Save Session
            </Button>
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Subject-Wise Weekly Study Progress
          </h2>
          {summary.subjectBreakdown.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Complete a study session to see your subject breakdown this week.
            </p>
          ) : (
            <div className="space-y-4">
              {summary.subjectBreakdown.map((b) => (
                <div key={b.subjectId} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                      {b.name}
                    </span>
                    <span className="text-slate-500 tabular-nums">{formatMinutes(b.minutes)}</span>
                  </div>
                  <ProgressBar value={b.minutes} max={maxMinutes} colorClass="bg-gradient-to-r from-indigo-500 to-violet-500" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Goals & Revision Checklist */}
          <Card padding="lg" className="lg:col-span-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Goals &amp; Revision Checklist
            </h2>
            {goals.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No study goals added yet. Set daily or weekly targets above!
              </p>
            ) : (
              <div className="space-y-2.5">
                {goals.map((g) => (
                  <div
                    key={g._id}
                    className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleGoal(g._id)}
                      className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                    >
                      {g.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            g.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {g.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge className="capitalize text-[10px]">{g.scope}</Badge>
                          {g.isRevisionItem && (
                            <Badge className="bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 text-[10px]">
                              Revision
                            </Badge>
                          )}
                          {g.subject && <Badge dotColor={g.subject.color} className="text-[10px]">{g.subject.code}</Badge>}
                          <span className="text-[11px] text-slate-400 tabular-nums">
                            {formatMinutes(g.targetMinutes)}
                          </span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteGoal(g._id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Study Sessions Log */}
          <Card padding="lg" className="lg:col-span-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent &amp; Planned Study Sessions
            </h2>
            {sessions.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Log your first study session to build momentum.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {sessions.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {s.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {s.subject && <Badge dotColor={s.subject.color}>{s.subject.code}</Badge>}
                        <Badge className={PRIORITY_STYLES[s.priority]?.className}>{s.priority}</Badge>
                        <span>{formatDate(s.date)}</span>
                        <span className="tabular-nums font-medium">
                          {formatMinutes(s.durationMinutes || s.plannedMinutes)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {s.status !== 'completed' ? (
                        <Button size="sm" variant="secondary" onClick={() => handleCompleteSession(s)}>
                          Done
                        </Button>
                      ) : (
                        <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Completed
                        </Badge>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s._id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                        aria-label="Delete session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Add Session Modal */}
      <Modal open={sessionModal} onClose={() => setSessionModal(false)} title="Log Study Session" size="sm">
        <form onSubmit={handleCreateSession} className="space-y-4">
          <Input
            label="Session Title"
            required
            value={sessionForm.title}
            onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
            placeholder="e.g. Dynamic Programming Revision"
          />
          <Select
            label="Subject (optional)"
            value={sessionForm.subject}
            onChange={(e) => setSessionForm({ ...sessionForm, subject: e.target.value })}
            placeholder="General Study"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Duration (min)"
              type="number"
              min="5"
              max="600"
              value={sessionForm.plannedMinutes}
              onChange={(e) => setSessionForm({ ...sessionForm, plannedMinutes: e.target.value })}
            />
            <Select
              label="Status"
              value={sessionForm.status}
              onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value })}
              options={[
                { value: 'completed', label: 'Completed' },
                { value: 'planned', label: 'Planned' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setSessionModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Save Session</Button>
          </div>
        </form>
      </Modal>

      {/* Add Goal Modal */}
      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Add Study Goal" size="sm">
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <Input
            label="Goal Title"
            required
            value={goalForm.title}
            onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
            placeholder="e.g. Revise Unit 2 OS Semaphores"
          />
          <Select
            label="Subject (optional)"
            value={goalForm.subject}
            onChange={(e) => setGoalForm({ ...goalForm, subject: e.target.value })}
            placeholder="General"
            options={subjects.map((s) => ({ value: s._id, label: `${s.code} — ${s.name}` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Scope"
              value={goalForm.scope}
              onChange={(e) => setGoalForm({ ...goalForm, scope: e.target.value })}
              options={[
                { value: 'daily', label: 'Daily Goal' },
                { value: 'weekly', label: 'Weekly Goal' },
              ]}
            />
            <Input
              label="Target Minutes"
              type="number"
              min="5"
              value={goalForm.targetMinutes}
              onChange={(e) => setGoalForm({ ...goalForm, targetMinutes: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={goalForm.isRevisionItem}
              onChange={(e) => setGoalForm({ ...goalForm, isRevisionItem: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Mark as revision checklist item
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setGoalModal(false)}>Cancel</Button>
            <Button type="submit" isLoading={saving}>Add Goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

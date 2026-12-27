import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Megaphone,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi, reminderApi } from '../api/services';
import { DashboardData } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import { Badge, Button, Card, ErrorState, LoadingSkeleton, StatCard } from '../components/ui';
import { formatDate, formatRelativeDeadline, getErrorMessage } from '../utils/formatters';
import { PRIORITY_STYLES } from '../utils/constants';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const res = await dashboardApi.get();
      setData(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRefreshAlerts = async () => {
    setScanning(true);
    try {
      await reminderApi.scan();
      await Promise.all([loadDashboard(), refreshNotifications()]);
      showToast({ type: 'success', title: 'Alerts refreshed', message: 'Deadline & overdue reminders updated.' });
    } catch (err) {
      showToast({ type: 'error', title: 'Refresh failed', message: getErrorMessage(err) });
    } finally {
      setScanning(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const { kpis } = data;
  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {formatDate(new Date(), 'EEEE, MMMM d, yyyy')}
            {user?.branch ? ` • ${user.branch} (Sem ${user.semester})` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            isLoading={scanning}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={handleRefreshAlerts}
          >
            Check Alerts
          </Button>
          <Button
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/assignments')}
          >
            New Assignment
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Total Assignments"
          value={kpis.totalAssignments}
          icon={<ClipboardCheck className="w-5 h-5" />}
          accent="indigo"
          onClick={() => navigate('/assignments')}
        />
        <StatCard
          label="Pending"
          value={kpis.pendingAssignments}
          icon={<Clock className="w-5 h-5" />}
          accent="amber"
          onClick={() => navigate('/assignments')}
        />
        <StatCard
          label="Completed"
          value={kpis.completedAssignments}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
          onClick={() => navigate('/assignments')}
        />
        <StatCard
          label="Upcoming Exams"
          value={kpis.upcomingExams}
          icon={<GraduationCap className="w-5 h-5" />}
          accent="violet"
          onClick={() => navigate('/exams')}
        />
        <StatCard
          label="Tests & Quizzes"
          value={kpis.upcomingTests}
          icon={<CalendarClock className="w-5 h-5" />}
          accent="blue"
          onClick={() => navigate('/exams')}
        />
        <StatCard
          label="Overdue Tasks"
          value={kpis.overdueTasks}
          icon={<AlertTriangle className="w-5 h-5" />}
          accent={kpis.overdueTasks > 0 ? 'rose' : 'emerald'}
          onClick={() => navigate('/assignments')}
        />
      </div>

      {/* Low Attendance Alert Banner */}
      {data.lowAttendance.length > 0 && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Attendance Warning ({data.lowAttendance.length} subject
                {data.lowAttendance.length > 1 ? 's' : ''} below target)
              </p>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                {data.lowAttendance
                  .map(
                    (a) =>
                      `${a.code || a.subject}: ${a.percentage}% (need ${a.classesNeeded} consecutive)`
                  )
                  .join(' • ')}
                . Based on student-entered records.
              </p>
            </div>
          </div>
          <Link to="/attendance">
            <Button variant="outline" size="sm" className="shrink-0">
              View Tracker
            </Button>
          </Link>
        </div>
      )}

      {/* Middle Row: Weekly Progress + Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7" padding="lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Academic Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Study hours logged &amp; tasks completed this week
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 hover:underline"
            >
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyProgress} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="studyHours" name="Study Hours" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completedTasks" name="Tasks Done" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5" padding="lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Today&apos;s Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Deadlines, tests, and labs due today
              </p>
            </div>
            <Link
              to="/calendar"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Calendar
            </Link>
          </div>

          {data.todaySchedule.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
              No deadlines due today. Great day to get ahead!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {data.todaySchedule.map((item) => (
                <Link
                  key={`${item.kind}-${item.id}`}
                  to={item.link}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 hover:bg-indigo-50/60 dark:hover:bg-slate-800 transition-colors"
                >
                  <span
                    className="w-2.5 h-9 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {item.subject} • <span className="capitalize">{item.kind}</span>
                    </p>
                  </div>
                  <Badge>{item.meta || formatDate(item.time, 'h:mm a')}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Bottom Row: Upcoming Deadlines + Notifications + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5" padding="lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h2>
            <span className="text-xs text-slate-400">Next 14 days</span>
          </div>
          {data.upcomingDeadlines.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No upcoming deadlines in the next 14 days.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.upcomingDeadlines.map((d) => {
                const pStyle = PRIORITY_STYLES[d.priority as keyof typeof PRIORITY_STYLES];
                return (
                  <Link
                    key={`${d.kind}-${d.id}`}
                    to={d.link}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: d.color }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {d.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {d.subject} • {formatRelativeDeadline(d.date)}
                        </p>
                      </div>
                    </div>
                    <Badge className={pStyle?.className}>{pStyle?.label || d.kind}</Badge>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-4" padding="lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-500" />
              Important Alerts
            </h2>
            <Link to="/reminders" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              All
            </Link>
          </div>
          {data.notifications.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              You&apos;re all caught up!
            </p>
          ) : (
            <div className="space-y-3">
              {data.notifications.slice(0, 5).map((n) => (
                <Link
                  key={n._id}
                  to={n.link || '/reminders'}
                  className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {n.message}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-3" padding="lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-violet-500" />
              Notices
            </h2>
            <Link to="/announcements" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              View
            </Link>
          </div>
          {data.announcements.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No notices published yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.announcements.slice(0, 4).map((a) => (
                <Link
                  key={a._id}
                  to="/announcements"
                  className="block p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-violet-200 dark:hover:border-violet-800 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge className="bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 text-[10px]">
                      {a.isDemo ? 'Demo Notice' : 'Official'}
                    </Badge>
                    <span className="text-[10px] text-slate-400">{formatDate(a.createdAt, 'MMM d')}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {a.title}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

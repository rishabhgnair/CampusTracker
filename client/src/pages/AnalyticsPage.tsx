import React, { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CheckCircle2, Clock, GraduationCap, UserCheck } from 'lucide-react';
import { analyticsApi } from '../api/services';
import { AnalyticsData } from '../types';
import { getErrorMessage } from '../utils/formatters';
import { Card, ErrorState, LoadingSkeleton, PageHeader, StatCard } from '../components/ui';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await analyticsApi.get();
      setData(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (error || !data) return <ErrorState message={error} onRetry={load} />;

  const { summary } = data;
  const nonZeroBreakdown = data.assignmentBreakdown.filter((i) => i.value > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Analytics"
        subtitle="Visual insights into assignment completion, subject workload, study productivity, exams, and attendance."
      />

      {/* Top KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Assignment Completion"
          value={`${summary.assignmentCompletionRate}%`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          label="Weekly Study Hours"
          value={`${summary.weeklyStudyHours}h`}
          icon={<Clock className="w-5 h-5" />}
          accent="indigo"
        />
        <StatCard
          label="Avg Exam Prep"
          value={`${summary.avgExamPrep}%`}
          icon={<GraduationCap className="w-5 h-5" />}
          accent="violet"
        />
        <StatCard
          label="Overall Attendance"
          value={`${summary.overallAttendance}%`}
          sublabel="Student-entered"
          icon={<UserCheck className="w-5 h-5" />}
          accent="blue"
        />
      </div>

      {/* Row 1: Assignment Breakdown + Weekly Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Completed vs Pending Assignments
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Status distribution across all recorded assignments
          </p>
          {nonZeroBreakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No assignments recorded yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={86}
                    paddingAngle={4}
                  >
                    {nonZeroBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card padding="lg" className="lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            14-Day Study Productivity
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Daily study hours logged &amp; tasks completed
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyProductivity}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="studyHours"
                  name="Study Hours"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#studyGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="completedTasks"
                  name="Tasks Done"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Subject-wise Workload + Attendance Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="lg" className="lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            Subject-Wise Workload
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Assignments, homework, practicals, and exams per subject
          </p>
          {data.subjectWorkload.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Add subjects to see workload analytics.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.subjectWorkload}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="assignments" name="Assignments" stackId="a" fill="#4F46E5" />
                  <Bar dataKey="homework" name="Homework" stackId="a" fill="#2563EB" />
                  <Bar dataKey="practicals" name="Practicals" stackId="a" fill="#0891B2" />
                  <Bar dataKey="exams" name="Exams" stackId="a" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card padding="lg" className="lg:col-span-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Attendance Statistics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Subject percentages vs required threshold (student-entered)
          </p>
          {data.attendanceStats.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No attendance data recorded yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.attendanceStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <ReferenceLine y={data.attendanceStats[0]?.required || 75} stroke="#EF4444" strokeDasharray="4 4" />
                  <Bar dataKey="percentage" name="Attendance %" radius={[6, 6, 0, 0]}>
                    {data.attendanceStats.map((entry) => (
                      <Cell
                        key={entry.subject}
                        fill={
                          entry.standing === 'safe'
                            ? '#10B981'
                            : entry.standing === 'warning'
                            ? '#F59E0B'
                            : '#EF4444'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Row 3: Exam Preparation Progress */}
      <Card padding="lg">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Examination Preparation Progress
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Syllabus completion percentage per scheduled exam or test
        </p>
        {data.examPrep.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No exams scheduled yet.
          </p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.examPrep} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="title" width={150} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="progress" name="Syllabus %" fill="#7C3AED" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
};

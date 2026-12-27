import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Button } from '../ui';

export const HeroSection: React.FC = () => (
  <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28">
    {/* Soft radial gradients */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-gradient-to-tr from-indigo-200/60 via-violet-200/50 to-blue-200/40 dark:from-indigo-900/30 dark:via-violet-900/20 dark:to-blue-900/20 blur-3xl"
    />

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Academic Planner for College Students
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Never Miss a Deadline.{' '}
            <span className="gradient-text">Stay Ahead</span> of Your Academics.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
            CampusTrack brings your assignments, semester exams, lab practicals, attendance health,
            study sessions, notes, and reminders together into one calm, high-clarity workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
            <Link to="/register" className="w-full sm:w-auto">
              <Button size="lg" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Start Planning Free
              </Button>
            </Link>
            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full">
                Try Demo Account
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              14 Integrated Modules
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              JWT-Protected Records
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck2 className="w-4 h-4 text-violet-500" />
              Light &amp; Dark Mode
            </span>
          </div>
        </div>

        {/* Live Product Preview Card */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl p-1.5 bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-blue-500/20 shadow-2xl">
            <div className="rounded-[22px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Semester 5 • Overview
                  </p>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Good evening, Alex
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                  On Track
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Pending', value: '4', tone: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Completed', value: '18', tone: 'text-emerald-600 dark:text-emerald-400' },
                  { label: 'Attendance', value: '82%', tone: 'text-indigo-600 dark:text-indigo-400' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 border border-slate-100 dark:border-slate-700/60"
                  >
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{stat.label}</p>
                    <p className={`mt-1 text-2xl font-bold tabular-nums ${stat.tone}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    title: 'Graph Algorithms Problem Set',
                    sub: 'CS501 • Data Structures',
                    due: 'Due in 2 days',
                    color: '#4F46E5',
                    badge: 'In Progress',
                  },
                  {
                    title: 'DBMS Internal Test II',
                    sub: 'CS502 • Seminar Hall 2',
                    due: '6 days left',
                    color: '#7C3AED',
                    badge: 'Exam',
                  },
                  {
                    title: 'POSIX Threads & Mutex Lab File',
                    sub: 'CS503 • Operating Systems',
                    due: 'Due Tomorrow',
                    color: '#0891B2',
                    badge: 'Lab File',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span
                      className="w-2.5 h-10 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.sub}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold">
                        {item.badge}
                      </span>
                      <p className="mt-1 text-[11px] text-slate-400 flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3" />
                        {item.due}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +18% weekly study consistency
                </span>
                <span>Synced with MongoDB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

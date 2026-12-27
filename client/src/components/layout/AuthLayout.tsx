import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../layout/BrandLogo';
import { ThemeToggle } from '../layout/ThemeToggle';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children }) => (
  <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-[#0B1120]">
    {/* Visual brand panel */}
    <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden gradient-brand p-10 text-white flex-col justify-between">
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute top-24 -left-16 w-64 h-64 rounded-full bg-blue-400/20 blur-2xl" />

      <div className="relative z-10 flex items-center gap-2.5">
        <div className="bg-white/15 backdrop-blur-sm p-2 rounded-xl border border-white/20">
          <span className="font-display font-extrabold text-xl tracking-tight">CT</span>
        </div>
        <div>
          <p className="font-display font-extrabold text-lg leading-none">CampusTrack</p>
          <p className="text-[11px] text-indigo-100 mt-0.5">Smart Academic Planner</p>
        </div>
      </div>

      <div className="relative z-10 space-y-6">
        <h2 className="text-3xl font-extrabold leading-tight">
          Never Miss a Deadline.
          <br />
          Stay Ahead of Your Academics.
        </h2>
        <p className="text-indigo-100 text-sm leading-relaxed max-w-sm">
          Centralize assignments, semester exams, practicals, attendance, notes, and study goals in
          a single distraction-free workspace.
        </p>
        <ul className="space-y-3 text-sm">
          {[
            'Live exam countdowns & syllabus checklists',
            'Subject-wise attendance health & warnings',
            'Color-coded Smart Calendar & study timer',
            'Private JWT-authenticated academic vault',
          ].map((point) => (
            <li key={point} className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="text-indigo-50">{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative z-10 text-xs text-indigo-200">
        © {new Date().getFullYear()} CampusTrack • MERN Full-Stack Edition
      </p>
    </div>

    {/* Form panel */}
    <div className="lg:col-span-7 flex flex-col">
      <div className="flex items-center justify-between p-5 sm:px-8">
        <div className="lg:hidden">
          <BrandLogo />
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-5 sm:px-8 pb-10">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          <div className="surface-card p-6 sm:p-7">{children}</div>
        </div>
      </div>
    </div>
  </div>
);

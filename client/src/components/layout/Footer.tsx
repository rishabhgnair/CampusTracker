import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => (
  <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <BrandLogo />
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Never Miss a Deadline. Stay Ahead of Your Academics. Built with the MERN stack for
            modern college students.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
            Platform
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">Features</a></li>
            <li><a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400">How It Works</a></li>
            <li><a href="#modules" className="hover:text-indigo-600 dark:hover:text-indigo-400">Academic Modules</a></li>
            <li><a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400">FAQ</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
            Quick Access
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">Student Login</Link></li>
            <li><Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">Create Account</Link></li>
            <li><Link to="/forgot-password" className="hover:text-indigo-600 dark:hover:text-indigo-400">Forgot Password</Link></li>
            <li><Link to="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
            Built With
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            React • Vite • TypeScript • Tailwind CSS • Node.js • Express • MongoDB • JWT • Recharts • FullCalendar
          </p>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <p>© {new Date().getFullYear()} CampusTrack – Smart Academic Planner. All rights reserved.</p>
        <p>Attendance records are student-entered unless linked to an official college ERP.</p>
      </div>
    </div>
  </footer>
);

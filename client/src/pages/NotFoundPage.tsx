import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { Button } from '../components/ui';

export const NotFoundPage: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-slate-50 dark:bg-[#0B1120]">
    <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-white shadow-glow mb-5">
      <GraduationCap className="w-8 h-8" />
    </div>
    <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
      Error 404
    </p>
    <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
      Page not found
    </h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md">
      The academic page you are looking for doesn&apos;t exist or has been moved.
    </p>
    <Link to="/" className="mt-6">
      <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>Back to Home</Button>
    </Link>
  </div>
);

import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  compact?: boolean;
  to?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, to = '/' }) => (
  <Link to={to} className="inline-flex items-center gap-2.5 group shrink-0">
    <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-sm group-hover:shadow-glow transition-shadow">
      <GraduationCap className="w-5 h-5 text-white" />
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className="font-display font-extrabold text-[17px] tracking-tight text-slate-900 dark:text-white">
          Campus<span className="text-indigo-600 dark:text-indigo-400">Track</span>
        </span>
        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase mt-0.5">
          Academic Planner
        </span>
      </div>
    )}
  </Link>
);

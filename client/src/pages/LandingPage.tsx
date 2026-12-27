import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  Megaphone,
  ShieldCheck,
  Timer,
  UserCheck,
} from 'lucide-react';
import { LandingNavbar } from '../components/layout/LandingNavbar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/features/HeroSection';
import { Button } from '../components/ui';

const FEATURES = [
  {
    icon: ClipboardCheck,
    title: 'Assignment Manager',
    desc: 'Track deadlines, priorities, faculty details, attachments, and submission confirmations with search & filters.',
    accent: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  {
    icon: GraduationCap,
    title: 'Exam & Quiz Countdown',
    desc: 'Live countdown timers for semester exams and internal tests paired with interactive syllabus checklists.',
    accent: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400',
  },
  {
    icon: FlaskConical,
    title: 'Homework & Lab Practicals',
    desc: 'Stay on top of daily homework, lab file deadlines, performed experiments, and written record status.',
    accent: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    icon: CalendarDays,
    title: 'Smart Unified Calendar',
    desc: 'Month, week, day, and agenda views color-coded by task type so your entire semester fits in one glance.',
    accent: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-cyan-400',
  },
  {
    icon: UserCheck,
    title: 'Attendance Health Tracker',
    desc: 'Quick-mark classes, compute exact recovery counts, and receive warnings against your college threshold.',
    accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    icon: BellRing,
    title: 'Smart Reminder System',
    desc: 'Schedule custom recurring reminders with in-app alerts, daily summaries, browser notifications, and optional email.',
    accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your semester workspace',
    desc: 'Register in seconds, set your college attendance requirement, and add your current semester subjects.',
  },
  {
    step: '02',
    title: 'Log deadlines & lab work',
    desc: 'Capture assignments, internal tests, semester exams, homework, practical files, and study notes with attachments.',
  },
  {
    step: '03',
    title: 'Track progress & never miss out',
    desc: 'Review your smart calendar, focus timer, attendance warnings, reminders, and Recharts analytics every day.',
  },
];

const MODULES = [
  { icon: BookOpen, label: 'Subjects Hub' },
  { icon: FileText, label: 'Notes & PDF Library' },
  { icon: Timer, label: 'Study Focus Timer' },
  { icon: Megaphone, label: 'Faculty Notices (Demo)' },
  { icon: BarChart3, label: 'Academic Analytics' },
  { icon: ShieldCheck, label: 'JWT Auth & Ownership' },
];

const FAQS = [
  {
    q: 'Are attendance percentages synced with my college ERP?',
    a: 'No—attendance records in CampusTrack are clearly labeled as student-entered unless your institution connects an official ERP data source.',
  },
  {
    q: 'How are faculty announcements labeled?',
    a: 'CampusTrack includes a demo admin interface so students and evaluators can test notice publishing. Every demo notice is clearly badged "Demo Notice" to distinguish it from official college circulars.',
  },
  {
    q: 'Is my academic data private?',
    a: 'Yes. Passwords are hashed with bcrypt, all private API routes require valid JWT authentication, and every academic record is strictly scoped to its owner.',
  },
  {
    q: 'Do email and browser notifications work out of the box?',
    a: 'In-app and browser notifications work immediately (with permission). Email notifications activate automatically when SMTP environment variables are configured on the backend.',
  },
];

export const LandingPage: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B1120]">
    <LandingNavbar />

    <main className="flex-1">
      <HeroSection />

      {/* Product intro strip */}
      <section className="py-10 border-y border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { value: '14', label: 'Integrated Modules' },
            { value: '13', label: 'MongoDB Schemas' },
            { value: '100%', label: 'Responsive Layouts' },
            { value: '24/7', label: 'Deadline Visibility' },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-3xl font-extrabold gradient-text tabular-nums">{item.value}</p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Designed for Real Semesters
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Everything you need to stay ahead
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Replace scattered spreadsheets, chat messages, and sticky notes with a single structured
            academic command center.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="surface-card p-6 hover:-translate-y-1 hover:shadow-soft transition-all duration-200"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${f.accent}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Organized in under two minutes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="relative p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl gradient-brand text-white text-sm font-bold tabular-nums">
                  {s.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules strip */}
      <section id="modules" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Plus built-in tools for deeper productivity
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="surface-card p-4 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white mb-10">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQS.map((item) => (
            <div key={item.q} className="surface-card p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl gradient-brand p-8 sm:p-12 text-center text-white shadow-glow">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to take control of your semester?
          </h2>
          <p className="mt-3 text-indigo-100 max-w-xl mx-auto text-sm sm:text-base">
            Join CampusTrack today and manage assignments, exams, labs, attendance, and study goals
            in one unified planner.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register">
              <Button
                variant="secondary"
                size="lg"
                className="!bg-white !text-indigo-700 hover:!bg-indigo-50"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Free Account
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="ghost"
                size="lg"
                className="!text-white border border-white/30 hover:!bg-white/10"
              >
                Sign In to Existing Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

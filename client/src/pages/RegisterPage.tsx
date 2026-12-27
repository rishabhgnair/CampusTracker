import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button, Input, Select } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/formatters';

export const RegisterPage: React.FC = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    branch: '',
    semester: '1',
    enrollmentNo: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        college: form.college.trim(),
        branch: form.branch.trim(),
        semester: Number(form.semester),
        enrollmentNo: form.enrollmentNo.trim(),
      });
      showToast({
        type: 'success',
        title: 'Account created!',
        message: 'Add your subjects to start planning your semester.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create student account"
      subtitle="Set up your personal academic planner in under a minute."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <Input
          label="Full Name"
          required
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="e.g. Alex Morgan"
          leftIcon={<UserIcon className="w-4 h-4" />}
        />

        <Input
          label="College Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          placeholder="you@college.edu"
          leftIcon={<Mail className="w-4 h-4" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Password"
            type="password"
            required
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            placeholder="Min 6 characters"
            leftIcon={<Lock className="w-4 h-4" />}
          />
          <Input
            label="Confirm Password"
            type="password"
            required
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            placeholder="Repeat password"
            leftIcon={<Lock className="w-4 h-4" />}
          />
        </div>

        <Input
          label="College / University"
          value={form.college}
          onChange={(e) => update('college', e.target.value)}
          placeholder="Optional"
          leftIcon={<Building2 className="w-4 h-4" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Branch / Major"
            value={form.branch}
            onChange={(e) => update('branch', e.target.value)}
            placeholder="e.g. Computer Science"
          />
          <Select
            label="Semester"
            value={form.semester}
            onChange={(e) => update('semester', e.target.value)}
            options={Array.from({ length: 8 }, (_, i) => ({
              value: String(i + 1),
              label: `Semester ${i + 1}`,
            }))}
          />
        </div>

        <Button type="submit" className="w-full mt-1" size="lg" isLoading={loading}>
          Create Account
        </Button>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

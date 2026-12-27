import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Lock } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button, Input } from '../components/ui';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/formatters';

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { setSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword({ token: token.trim(), password });
      setSession(res.data.data.token, res.data.data.user);
      showToast({
        type: 'success',
        title: 'Password updated',
        message: 'You are now signed in with your new password.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Choose a strong new password for your CampusTrack account."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
        <Input
          label="Reset Token"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste reset token"
          leftIcon={<KeyRound className="w-4 h-4" />}
        />
        <Input
          label="New Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 6 characters"
          leftIcon={<Lock className="w-4 h-4" />}
        />
        <Input
          label="Confirm New Password"
          type="password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Repeat new password"
          leftIcon={<Lock className="w-4 h-4" />}
        />
        <Button type="submit" className="w-full" size="lg" isLoading={loading}>
          Update Password
        </Button>
        <p className="text-center text-xs text-slate-500">
          <Link to="/login" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            Return to Sign In
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

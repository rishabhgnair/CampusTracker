import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Lock, Monitor, Moon, Palette, ShieldAlert, Sun, User as UserIcon } from 'lucide-react';
import { authApi, userApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useBrowserNotifications } from '../hooks/useBrowserNotifications';
import { ThemeMode } from '../types';
import { SUBJECT_COLORS } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';
import {
  Button,
  Card,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '../components/ui';

export const SettingsPage: React.FC = () => {
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const { requestPermission } = useBrowserNotifications();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    college: user?.college || '',
    branch: user?.branch || '',
    semester: String(user?.semester || 1),
    enrollmentNo: user?.enrollmentNo || '',
    bio: user?.bio || '',
    avatarColor: user?.avatarColor || '#4F46E5',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [threshold, setThreshold] = useState(String(user?.attendanceThreshold || 75));
  const [prefs, setPrefs] = useState(
    user?.notificationPrefs || {
      inApp: true,
      email: false,
      browser: false,
      dailySummary: true,
      overdueAlerts: true,
      examAlerts: true,
      defaultLeadMinutes: 60,
    }
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await userApi.updateProfile({
        ...profile,
        semester: Number(profile.semester),
      });
      setUser(res.data.data.user);
      showToast({ type: 'success', title: 'Profile updated' });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePreferences = async (nextTheme?: ThemeMode) => {
    setSavingPrefs(true);
    try {
      const chosenTheme = nextTheme || theme;
      if (nextTheme) setTheme(nextTheme);
      const res = await userApi.updatePreferences({
        theme: chosenTheme,
        attendanceThreshold: Number(threshold),
        notificationPrefs: prefs,
      });
      setUser(res.data.data.user);
      showToast({ type: 'success', title: 'Preferences saved' });
    } catch (err) {
      showToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      showToast({ type: 'warning', title: 'Password too short', message: 'Minimum 6 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast({ type: 'warning', title: 'Passwords do not match' });
      return;
    }
    setSavingPw(true);
    try {
      await authApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      showToast({ type: 'success', title: 'Password updated' });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userApi.deleteAccount();
      logout();
      showToast({ type: 'info', title: 'Account deleted' });
      navigate('/', { replace: true });
    } catch (err) {
      showToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        subtitle="Manage your student profile, theme, attendance threshold, notifications, and account security."
      />

      {/* Profile Management */}
      <Card padding="lg">
        <div className="flex items-center gap-2.5 mb-5">
          <UserIcon className="w-5 h-5 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Profile Information</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
            <Input label="Email (read-only)" value={user?.email || ''} disabled />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="College / University"
              value={profile.college}
              onChange={(e) => setProfile({ ...profile, college: e.target.value })}
            />
            <Input
              label="Branch / Department"
              value={profile.branch}
              onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Current Semester"
              value={profile.semester}
              onChange={(e) => setProfile({ ...profile, semester: e.target.value })}
              options={Array.from({ length: 8 }, (_, i) => ({
                value: String(i + 1),
                label: `Semester ${i + 1}`,
              }))}
            />
            <Input
              label="Enrollment / Roll Number"
              value={profile.enrollmentNo}
              onChange={(e) => setProfile({ ...profile, enrollmentNo: e.target.value })}
            />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
              Avatar Accent Color
            </p>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setProfile({ ...profile, avatarColor: hex })}
                  className={`w-7 h-7 rounded-full ${
                    profile.avatarColor === hex
                      ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900'
                      : 'opacity-80'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
          <Textarea
            label="Bio"
            rows={2}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={savingProfile}>Save Profile</Button>
          </div>
        </form>
      </Card>

      {/* Theme Selection */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Palette className="w-5 h-5 text-violet-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Appearance &amp; Theme</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { key: 'light' as ThemeMode, label: 'Light Mode', icon: Sun },
            { key: 'dark' as ThemeMode, label: 'Dark Mode', icon: Moon },
            { key: 'system' as ThemeMode, label: 'System Default', icon: Monitor },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSavePreferences(opt.key)}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-semibold">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Attendance & Notification Preferences */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Academic &amp; Notification Preferences
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Minimum Attendance Requirement (%)"
            type="number"
            min="50"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            hint="Used to calculate attendance warnings across all subjects."
          />
          <Select
            label="Default Reminder Lead Time"
            value={String(prefs.defaultLeadMinutes)}
            onChange={(e) =>
              setPrefs({ ...prefs, defaultLeadMinutes: Number(e.target.value) })
            }
            options={[
              { value: '15', label: '15 minutes before' },
              { value: '60', label: '1 hour before' },
              { value: '360', label: '6 hours before' },
              { value: '1440', label: '1 day before' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            { key: 'inApp', label: 'In-App Notifications' },
            { key: 'email', label: 'Email Alerts (when SMTP is enabled)' },
            { key: 'dailySummary', label: 'Daily Upcoming Task Summary' },
            { key: 'overdueAlerts', label: 'Overdue Task Warnings' },
            { key: 'examAlerts', label: 'Upcoming Exam Reminders' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer"
            >
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {item.label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key as keyof typeof prefs])}
                onChange={(e) =>
                  setPrefs({ ...prefs, [item.key]: e.target.checked })
                }
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </label>
          ))}
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Browser Push Permission
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                const res = await requestPermission();
                setPrefs({ ...prefs, browser: res === 'granted' });
                showToast({
                  type: res === 'granted' ? 'success' : 'warning',
                  title: `Browser permission: ${res}`,
                });
              }}
            >
              Request
            </Button>
          </div>
        </div>

        <div className="flex justify-end">
          <Button isLoading={savingPrefs} onClick={() => handleSavePreferences()}>
            Save Preferences
          </Button>
        </div>
      </Card>

      {/* Password & Danger Zone */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-emerald-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Change Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Current Password"
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
          />
          <Input
            label="New Password"
            type="password"
            required
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
          />
          <Input
            label="Confirm New"
            type="password"
            required
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
          />
          <div className="sm:col-span-3 flex justify-end">
            <Button type="submit" variant="secondary" isLoading={savingPw}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      <Card padding="lg" className="border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-rose-700 dark:text-rose-300">Delete Account</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently remove your profile and all stored academic records. This action cannot be undone.
            </p>
          </div>
        </div>
        <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
          Delete Account
        </Button>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteAccount}
        isLoading={deleting}
        title="Permanently Delete Account?"
        description="All your subjects, assignments, exams, attendance, notes, and study history will be erased forever."
        confirmLabel="Yes, Delete Everything"
      />
    </div>
  );
};

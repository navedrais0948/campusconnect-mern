import { useEffect, useState } from 'react';
import { Loader2, Mail, Save, User, GraduationCap, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter';
import { PageHeader } from '../../components/StatusViews';
import { authApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { ACADEMIC_YEARS, formatDate, getErrorMessage, getFieldErrors } from '../../utils/formatters';

export default function StudentProfilePage() {
  const { user, updateProfile, stats, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    department: '',
    year: '',
    phone: '',
    bio: '',
  });
  const [saving, setSaving] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        studentId: user.studentId || '',
        department: user.department || '',
        year: user.year || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileErrors({});
    try {
      await updateProfile(form);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError('New password must be different from your current password.');
      return;
    }

    setChangingPassword(true);
    try {
      const { data } = await authApi.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success(data.message || 'Password updated successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      const msg = getErrorMessage(err);
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setChangingPassword(false);
    }
  };

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout role="student">
      <PageHeader
        eyebrow="Account Settings"
        title="My Profile"
        description="Manage your personal details and campus information shown to event organizers."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Account summary card */}
        <aside className="lg:col-span-4">
          <div className="campus-card p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-2xl font-extrabold text-teal-400">
              {initials}
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
            <div className="mt-4 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <GraduationCap className="h-3.5 w-3.5" />
                Student Account
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 text-left">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Registered
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                  {stats?.activeRegistrations ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Cancelled
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                  {stats?.cancelledRegistrations ?? 0}
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs text-slate-400">
              Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </aside>

        {/* Editable profile form */}
        <section className="campus-card p-6 sm:p-8 lg:col-span-8">
          <div className="mb-6 flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <User className="h-5 w-5 text-teal-600" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Personal Information
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {Object.keys(profileErrors).length > 0 && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <ul className="list-disc pl-5 text-xs space-y-0.5">
                  {Object.entries(profileErrors).map(([field, msg]) => (
                    <li key={field}>
                      <span className="font-semibold capitalize">{field}:</span> {msg}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="campus-label">
                  Full Name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  className="campus-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="campus-label">Email Address (read-only)</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="campus-input"
                />
              </div>

              <div>
                <label htmlFor="studentId" className="campus-label">
                  Student ID
                </label>
                <input
                  id="studentId"
                  name="studentId"
                  type="text"
                  value={form.studentId}
                  onChange={handleChange}
                  placeholder="e.g. CS2026-042"
                  className="campus-input"
                />
              </div>

              <div>
                <label htmlFor="phone" className="campus-label">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Optional contact number"
                  className="campus-input"
                />
              </div>

              <div>
                <label htmlFor="department" className="campus-label">
                  Department / Major
                </label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                  className="campus-input"
                />
              </div>

              <div>
                <label htmlFor="year" className="campus-label">
                  Academic Year
                </label>
                <select
                  id="year"
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                  className="campus-input"
                >
                  <option value="">Select year</option>
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio" className="campus-label">
                  Short Bio
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  maxLength={400}
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Share your clubs, interests, or skills (max 400 characters)"
                  className="campus-input resize-none"
                />
                <p className="mt-1 text-right text-xs text-slate-400">{form.bio.length}/400</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={saving} className="btn-primary px-6">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="campus-card p-6 sm:p-8 lg:col-span-8 lg:col-start-5">
          <div className="mb-6 flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-teal-600" />
              <h3 className="font-display text-lg font-bold text-slate-900">Change Password</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>

          {passwordError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="campus-label">
                Current Password *
              </label>
              <input
                id="currentPassword"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder="Enter your current password"
                className="campus-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="newPassword" className="campus-label">
                  New Password *
                </label>
                <input
                  id="newPassword"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  placeholder="Min. 8 characters"
                  className="campus-input"
                />
                <PasswordStrengthMeter password={passwordForm.newPassword} />
              </div>

              <div>
                <label htmlFor="confirmNewPassword" className="campus-label">
                  Confirm New Password *
                </label>
                <input
                  id="confirmNewPassword"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={passwordForm.confirmNewPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, confirmNewPassword: e.target.value }))
                  }
                  placeholder="Re-enter new password"
                  className="campus-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={changingPassword} className="btn-dark px-6">
                {changingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { Loader2, Mail, Save, ShieldCheck, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter';
import { PageHeader } from '../../components/StatusViews';
import { authApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function AdminProfilePage() {
  const { user, updateProfile, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: '', department: '', phone: '', bio: '' });
  const [saving, setSaving] = useState(false);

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
        department: user.department || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Administrator profile updated.');
    } catch (err) {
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

  const initials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <DashboardLayout role="admin">
      <PageHeader
        eyebrow="Administration"
        title="Admin Profile & Security"
        description="Update your administrator contact details and keep your account password secure."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <div className="campus-card p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-2xl font-extrabold text-amber-400">
              {initials}
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
              <Mail className="h-3.5 w-3.5" />
              {user?.email}
            </p>
            <div className="mt-4 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Administrator
              </span>
            </div>
            <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">
              Account created {formatDate(user?.createdAt)}
            </p>
          </div>
        </aside>

        <section className="campus-card p-6 sm:p-8 lg:col-span-8">
          <h3 className="mb-5 border-b border-slate-100 pb-4 font-display text-lg font-bold text-slate-900">
            Account Details
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="admin-name" className="campus-label">
                  Full Name *
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="campus-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="campus-label">Email Address (read-only)</label>
                <input type="email" value={user?.email || ''} disabled className="campus-input" />
              </div>

              <div>
                <label htmlFor="admin-dept" className="campus-label">
                  Office / Department
                </label>
                <input
                  id="admin-dept"
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                  placeholder="e.g. Student Affairs"
                  className="campus-input"
                />
              </div>

              <div>
                <label htmlFor="admin-phone" className="campus-label">
                  Phone Number
                </label>
                <input
                  id="admin-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="Optional contact number"
                  className="campus-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="admin-bio" className="campus-label">
                  Role Note / Bio
                </label>
                <textarea
                  id="admin-bio"
                  rows={3}
                  maxLength={400}
                  value={form.bio}
                  onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Optional description of responsibilities"
                  className="campus-input resize-none"
                />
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

        <section className="campus-card p-6 sm:p-8 lg:col-span-8 lg:col-start-5">
          <div className="mb-5 flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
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
              <label htmlFor="adminCurrentPassword" className="campus-label">
                Current Password *
              </label>
              <input
                id="adminCurrentPassword"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                className="campus-input"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="adminNewPassword" className="campus-label">
                  New Password *
                </label>
                <input
                  id="adminNewPassword"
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
                <label htmlFor="adminConfirmPassword" className="campus-label">
                  Confirm New Password *
                </label>
                <input
                  id="adminConfirmPassword"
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

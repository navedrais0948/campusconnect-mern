import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, GraduationCap, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PublicLayout from '../../components/PublicLayout';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter';
import { useAuth } from '../../context/AuthContext';
import { ACADEMIC_YEARS, getErrorMessage, getFieldErrors } from '../../utils/formatters';

export default function StudentRegisterPage() {
  const { registerStudent } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    department: '',
    year: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
    if (fieldErrors[e.target.name]) {
      setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerStudent({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        studentId: form.studentId.trim(),
        department: form.department.trim(),
        year: form.year,
      });
      toast.success('Welcome to CampusConnect! Your account is ready.');
      navigate('/student/dashboard');
    } catch (err) {
      const msg = getErrorMessage(err);
      setFieldErrors(getFieldErrors(err));
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl lg:grid-cols-12">
          {/* Left branding panel */}
          <div className="hidden flex-col justify-between bg-slate-900 p-10 text-white lg:col-span-5 lg:flex">
            <div>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/20 text-teal-400">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight">
                Join your campus community.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Create your free student account to register for events, manage your schedule, and
                never miss an announcement.
              </p>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                One-click registration for campus events
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Track active & cancelled registrations
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Secure password hashing & JWT sessions
              </li>
            </ul>
          </div>

          {/* Right form */}
          <div className="p-6 sm:p-10 lg:col-span-7">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Student Registration
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-teal-700 hover:underline">
                  Log in here
                </Link>
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <p>{error}</p>
                {Object.keys(fieldErrors).length > 1 && (
                  <ul className="mt-1.5 list-disc pl-5 text-xs space-y-0.5">
                    {Object.entries(fieldErrors).map(([field, msg]) => (
                      <li key={field}>
                        <span className="font-semibold capitalize">{field}:</span> {msg}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="campus-label">
                    Full Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Aarav Mehta"
                    className="campus-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="email" className="campus-label">
                    College Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@college.edu"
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
                    placeholder="Optional (e.g. CS2026-014)"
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
                    <option value="">Select year (optional)</option>
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="department" className="campus-label">
                    Department / Major
                  </label>
                  <input
                    id="department"
                    name="department"
                    type="text"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="Optional (e.g. Computer Science)"
                    className="campus-input"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="campus-label">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Min. 8 characters"
                      className="campus-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <PasswordStrengthMeter password={form.password} />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="campus-label">
                    Confirm Password *
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className="campus-input"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full py-3">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Student Account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

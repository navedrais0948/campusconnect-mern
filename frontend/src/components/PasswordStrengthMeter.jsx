import { Check, X } from 'lucide-react';

export function evaluatePasswordStrength(password = '') {
  const checks = [
    { label: '8+ characters', pass: password.length >= 8 },
    { label: 'Uppercase letter', pass: /[A-Z]/.test(password) },
    { label: 'Number', pass: /\d/.test(password) },
    { label: 'Special symbol', pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const meta =
    score <= 1
      ? { text: 'Weak', barClass: 'bg-rose-500', textClass: 'text-rose-700' }
      : score === 2
      ? { text: 'Fair', barClass: 'bg-amber-500', textClass: 'text-amber-700' }
      : score === 3
      ? { text: 'Good', barClass: 'bg-teal-500', textClass: 'text-teal-700' }
      : { text: 'Strong', barClass: 'bg-emerald-600', textClass: 'text-emerald-700' };
  return { checks, score, ...meta };
}

export default function PasswordStrengthMeter({ password = '' }) {
  if (!password) return null;
  const { checks, score, text, barClass, textClass } = evaluatePasswordStrength(password);

  return (
    <div className="mt-2 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-500">Password strength</span>
        <span className={`font-semibold ${textClass}`}>{text}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              step <= score ? barClass : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
        {checks.map((check) => (
          <li
            key={check.label}
            className={`inline-flex items-center gap-1 ${
              check.pass ? 'text-emerald-700' : 'text-slate-400'
            }`}
          >
            {check.pass ? <Check className="h-3 w-3 shrink-0" /> : <X className="h-3 w-3 shrink-0" />}
            {check.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

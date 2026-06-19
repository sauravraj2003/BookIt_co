import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/lib/store';
import { PhoneInput } from '@/components/auth/PhoneInput';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { validatePhone, validateRequired } from '@/utils/validation';

export default function SignIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/home';
  const pendingRole = location.state?.pendingRole;

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    const p = validatePhone(phone);
    if (!p.valid) errs.phone = p.message;
    const pw = validateRequired(password, 'Password');
    if (!pw.valid) errs.password = pw.message;
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setErrors({});

    // 500ms debounce to prevent double submit
    setTimeout(() => {
      const user = signIn(phone, password);
      setSubmitting(false);
      if (!user) {
        setErrors({ general: 'Phone number not registered or incorrect password.' });
        return;
      }
      // Role-based redirect
      if (user.role === 'admin') navigate('/admin', { replace: true });
      else if (user.role === 'merchant') navigate('/merchant', { replace: true });
      else if (user.role === 'merchant_pending') {
        toast.info('Your merchant account is under admin review. You will be notified once approved.');
      } else if (user.role === 'merchant_rejected') {
        toast.error('Your merchant application was not approved. Please contact support.');
      } else {
        navigate(from, { replace: true });
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 justify-center">
            <div className="size-10 rounded-xl bg-zinc-900 text-zinc-50 grid place-items-center font-mono font-bold text-lg">B</div>
            <span className="text-2xl font-black tracking-tight">BookIt</span>
          </Link>

          {/* Pending/rejected banners */}
          {pendingRole === 'merchant_pending' && (
            <div className="mb-6 bg-amber-50 ring-1 ring-amber-200 rounded-2xl p-4 text-sm text-amber-900">
              <p className="font-semibold">Merchant account under review</p>
              <p className="mt-1 text-xs text-amber-700">Your application is being reviewed by our team. You'll receive a notification once approved.</p>
            </div>
          )}
          {pendingRole === 'merchant_rejected' && (
            <div className="mb-6 bg-rose-50 ring-1 ring-rose-200 rounded-2xl p-4 text-sm text-rose-900">
              <p className="font-semibold">Merchant application not approved</p>
              <p className="mt-1 text-xs text-rose-700">Please contact support for more information.</p>
            </div>
          )}

          <div className="bg-white ring-1 ring-zinc-200 rounded-3xl p-8">
            <h1 className="text-2xl font-black tracking-tight mb-1">Welcome back</h1>
            <p className="text-sm text-zinc-500 mb-6">Sign in with your phone number</p>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-zinc-600 mb-2 block">Phone Number</label>
                <PhoneInput
                  id="signin-phone"
                  value={phone}
                  onChange={setPhone}
                  error={errors.phone}
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-zinc-600 mb-2 block">Password</label>
                <PasswordInput
                  id="signin-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  autoComplete="current-password"
                />
              </div>

              {errors.general && (
                <p className="text-sm text-rose-600 bg-rose-50 ring-1 ring-rose-100 rounded-xl px-3 py-2">{errors.general}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                id="signin-submit"
                className="w-full bg-zinc-900 text-zinc-50 py-3.5 rounded-xl font-bold text-sm disabled:opacity-60 transition-opacity mt-2"
              >
                {submitting ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-zinc-500">
              No account yet?{' '}
              <Link to="/register" className="font-semibold text-zinc-900 hover:underline">Create one</Link>
            </div>
          </div>

          {/* Demo hint */}
          <p className="mt-4 text-center text-xs text-zinc-400">
            Demo admin: phone <span className="font-mono">0000000000</span>
          </p>
        </div>
      </div>
    </div>
  );
}

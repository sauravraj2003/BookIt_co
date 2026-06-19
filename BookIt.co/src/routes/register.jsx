import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/lib/store';
import { PhoneInput } from '@/components/auth/PhoneInput';
import { PasswordInput } from '@/components/auth/PasswordInput';
import {
  validateName, validatePhone, validateEmail,
  validatePassword, validateConfirmPassword
} from '@/utils/validation';
import { sanitizeText, sanitizeEmail } from '@/utils/sanitize';
import { User, Store, ChevronRight, ChevronDown, GraduationCap } from 'lucide-react';

// ---- Stable helper components defined at module level to prevent focus loss ----
// These MUST NOT be defined inside the Register component function.
// Defining them inside would cause React to treat them as new component types on
// every render, unmounting/remounting the input and stealing focus after each keystroke.

function Field({ label, required, children }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-widest text-zinc-600 mb-2 flex items-center gap-1">
        {label}
        {required && <span className="text-rose-500 font-bold">*</span>}
      </label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, error, id, type = 'text', autoComplete }) {
  return (
    <div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full bg-zinc-50 ring-1 rounded-xl px-4 h-12 text-sm outline-none transition-all cursor-text ${error ? 'ring-rose-400' : 'ring-zinc-200 focus:ring-zinc-900'}`}
      />
      {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
    </div>
  );
}

// Campuses list — designed for future extension
const CAMPUSES = [
  { id: '', label: 'Select your campus…' },
  { id: 'main', label: 'Main Campus' },
  { id: 'north', label: 'North Campus' },
  { id: 'south', label: 'South Campus' },
  { id: 'east', label: 'East Campus' },
  { id: 'west', label: 'West Campus' },
  { id: 'medical', label: 'Medical Campus' },
  { id: 'tech', label: 'Tech Campus' },
];

function CampusSelect({ value, onChange, error, id }) {
  return (
    <div>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-zinc-50 ring-1 rounded-xl px-4 h-12 text-sm outline-none transition-all appearance-none cursor-pointer pr-10 ${error ? 'ring-rose-400 text-zinc-900' : value ? 'ring-zinc-200 focus:ring-zinc-900 text-zinc-900' : 'ring-zinc-200 focus:ring-zinc-900 text-zinc-400'}`}
        >
          {CAMPUSES.map((c) => (
            <option key={c.id} value={c.id} disabled={c.id === ''} className="text-zinc-900">
              {c.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
    </div>
  );
}

export default function Register() {
  const { signUpUser, signUpMerchant } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('select'); // 'select' | 'user' | 'merchant' | 'merchant-done'
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // ---- Customer (user) fields ----
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [campus, setCampus] = useState('');
  // Optional fields
  const [email, setEmail] = useState('');
  const [hall, setHall] = useState('');
  const [roomNumber, setRoomNumber] = useState('');

  // ---- Merchant-only fields ----
  const [canteenName, setCanteenName] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [merchantPhone, setMerchantPhone] = useState('');
  const [merchantEmail, setMerchantEmail] = useState('');
  const [merchantPassword, setMerchantPassword] = useState('');
  const [merchantConfirm, setMerchantConfirm] = useState('');
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);

  // ---- Validation ----
  const validateUser = () => {
    const errs = {};
    const n = validateName(name, 'Full Name'); if (!n.valid) errs.name = n.message;
    const p = validatePhone(phone); if (!p.valid) errs.phone = p.message;
    const pw = validatePassword(password); if (!pw.valid) errs.password = pw.message;
    const cp = validateConfirmPassword(password, confirmPassword); if (!cp.valid) errs.confirmPassword = cp.message;
    if (!campus) errs.campus = 'Please select a campus to continue.';
    // Email is optional — only validate format if provided
    if (email.trim()) {
      const em = validateEmail(email); if (!em.valid) errs.email = em.message;
    }
    return errs;
  };

  const validateMerchant = () => {
    const errs = {};
    const n = validateName(merchantName, 'Owner Name'); if (!n.valid) errs.merchantName = n.message;
    const cn = validateName(canteenName, 'Canteen / Shop Name'); if (!cn.valid) errs.canteenName = cn.message;
    const p = validatePhone(merchantPhone); if (!p.valid) errs.merchantPhone = p.message;
    if (merchantEmail.trim()) {
      const em = validateEmail(merchantEmail); if (!em.valid) errs.merchantEmail = em.message;
    }
    const pw = validatePassword(merchantPassword); if (!pw.valid) errs.merchantPassword = pw.message;
    const cp = validateConfirmPassword(merchantPassword, merchantConfirm); if (!cp.valid) errs.merchantConfirm = cp.message;
    return errs;
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();
    const errs = validateUser();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setTimeout(() => {
      signUpUser({
        name: sanitizeText(name),
        phone,
        email: email.trim() ? sanitizeEmail(email) : '',
        password,
        campus,
        hall: hall.trim() || undefined,
        roomNumber: roomNumber.trim() || undefined,
      });
      toast.success('Account created! Welcome to BookIt.');
      navigate('/home', { replace: true });
      setSubmitting(false);
    }, 500);
  };

  const handleMerchantSubmit = (e) => {
    e.preventDefault();
    const errs = validateMerchant();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    setTimeout(() => {
      signUpMerchant({
        ownerName: sanitizeText(merchantName),
        canteenName: sanitizeText(canteenName),
        phone: merchantPhone,
        email: merchantEmail.trim() ? sanitizeEmail(merchantEmail) : '',
        password: merchantPassword,
        deliveryAvailable,
      });
      setStep('merchant-done');
      setSubmitting(false);
    }, 500);
  };

  // ---- Step: Account type selection ----
  if (step === 'select') {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="flex items-center gap-2 mb-8 justify-center cursor-pointer">
            <div className="size-10 rounded-xl bg-zinc-900 text-zinc-50 grid place-items-center font-mono font-bold text-lg">B</div>
            <span className="text-2xl font-black tracking-tight">BookIt</span>
          </Link>
          <div className="bg-white ring-1 ring-zinc-200 rounded-3xl p-8">
            <h1 className="text-2xl font-black tracking-tight mb-1">Create account</h1>
            <p className="text-sm text-zinc-500 mb-6">Who are you joining as?</p>
            <div className="grid gap-3">
              <button
                onClick={() => setStep('user')}
                className="p-5 ring-1 ring-zinc-200 rounded-2xl text-left hover:ring-zinc-900 transition-all flex items-center gap-4 group cursor-pointer"
              >
                <div className="size-12 rounded-xl bg-zinc-100 group-hover:bg-zinc-900 group-hover:text-zinc-50 grid place-items-center transition-colors">
                  <User className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">I'm a Customer</p>
                  <p className="text-xs text-zinc-500 mt-0.5">Order food, skip queues, earn rewards</p>
                </div>
                <ChevronRight className="size-4 text-zinc-400" />
              </button>
              <button
                onClick={() => setStep('merchant')}
                className="p-5 ring-1 ring-zinc-200 rounded-2xl text-left hover:ring-zinc-900 transition-all flex items-center gap-4 group cursor-pointer"
              >
                <div className="size-12 rounded-xl bg-zinc-100 group-hover:bg-zinc-900 group-hover:text-zinc-50 grid place-items-center transition-colors">
                  <Store className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">I'm a Merchant / Owner</p>
                  <p className="text-xs text-zinc-500 mt-0.5">List your canteen or shop, manage orders</p>
                </div>
                <ChevronRight className="size-4 text-zinc-400" />
              </button>
            </div>
            <div className="mt-6 text-center text-sm text-zinc-500">
              Already have an account?{' '}
              <Link to="/signin" className="font-semibold text-zinc-900 hover:underline cursor-pointer">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- Step: Merchant done ----
  if (step === 'merchant-done') {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white ring-1 ring-zinc-200 rounded-3xl p-8 text-center">
          <div className="size-16 mx-auto rounded-2xl bg-amber-100 grid place-items-center mb-5">
            <span className="text-3xl">⏳</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">Application submitted!</h2>
          <p className="text-sm text-zinc-500 mt-3">
            Your merchant account for <strong>{sanitizeText(canteenName)}</strong> is under review.
            Our team will verify your details and notify you within 24–48 hours.
          </p>
          <Link to="/" className="mt-6 block bg-zinc-900 text-zinc-50 py-3 rounded-xl text-sm font-bold cursor-pointer">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // ---- Step: Customer registration ----
  if (step === 'user') {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <button onClick={() => setStep('select')} className="text-xs text-zinc-500 mb-6 hover:text-zinc-900 flex items-center gap-1 cursor-pointer">
            ← Back
          </button>
          <div className="bg-white ring-1 ring-zinc-200 rounded-3xl p-8">
            <h1 className="text-2xl font-black tracking-tight mb-1">Customer account</h1>
            <p className="text-sm text-zinc-500 mb-6">Create your BookIt account</p>

            <form onSubmit={handleUserSubmit} noValidate className="space-y-4">
              {/* ---- Required fields ---- */}
              <Field label="Full Name" required>
                <TextInput id="user-name" value={name} onChange={setName} placeholder="Your full name" error={errors.name} autoComplete="name" />
              </Field>

              <Field label="Phone Number" required>
                <PhoneInput id="user-phone" value={phone} onChange={setPhone} error={errors.phone} />
              </Field>

              <Field label="Campus" required>
                <CampusSelect id="user-campus" value={campus} onChange={setCampus} error={errors.campus} />
              </Field>

              <Field label="Password" required>
                <PasswordInput id="user-password" value={password} onChange={(e) => setPassword(e.target.value)} showStrength error={errors.password} autoComplete="new-password" />
              </Field>

              <Field label="Confirm Password" required>
                <PasswordInput id="user-confirm" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" error={errors.confirmPassword} autoComplete="new-password" />
              </Field>

              {/* ---- Optional fields section ---- */}
              <div className="border-t border-zinc-100 pt-3">
                <p className="text-[10px] uppercase tracking-widest text-zinc-400 font-mono mb-3">Optional — fill in later</p>

                <div className="space-y-4">
                  <Field label="Email">
                    <TextInput id="user-email" value={email} onChange={setEmail} placeholder="you@example.com" error={errors.email} type="email" autoComplete="email" />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Hall">
                      <TextInput id="user-hall" value={hall} onChange={setHall} placeholder="e.g. Hall 3" />
                    </Field>
                    <Field label="Room No.">
                      <TextInput id="user-room" value={roomNumber} onChange={setRoomNumber} placeholder="e.g. 204" />
                    </Field>
                  </div>
                </div>
              </div>

              <button type="submit" disabled={submitting} id="user-register-submit" className="w-full bg-zinc-900 text-zinc-50 py-3.5 rounded-xl font-bold text-sm disabled:opacity-60 cursor-pointer">
                {submitting ? 'Creating account…' : 'Create Account'}
              </button>
            </form>

            <div className="mt-4 text-center text-sm text-zinc-500">
              Already have an account?{' '}
              <Link to="/signin" className="font-semibold text-zinc-900 hover:underline cursor-pointer">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- Step: Merchant registration ----
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <button onClick={() => setStep('select')} className="text-xs text-zinc-500 mb-6 hover:text-zinc-900 cursor-pointer">← Back</button>
        <div className="bg-white ring-1 ring-zinc-200 rounded-3xl p-8">
          <h1 className="text-2xl font-black tracking-tight mb-1">Merchant account</h1>
          <p className="text-sm text-zinc-500 mb-6">Your application will be reviewed by admin</p>
          <form onSubmit={handleMerchantSubmit} noValidate className="space-y-4">
            <Field label="Owner Name" required>
              <TextInput id="m-owner" value={merchantName} onChange={setMerchantName} placeholder="Your full name" error={errors.merchantName} autoComplete="name" />
            </Field>
            <Field label="Canteen / Shop Name" required>
              <TextInput id="m-canteen" value={canteenName} onChange={setCanteenName} placeholder="e.g. Hall 5 Canteen" error={errors.canteenName} />
            </Field>
            <Field label="Phone Number" required>
              <PhoneInput id="m-phone" value={merchantPhone} onChange={setMerchantPhone} error={errors.merchantPhone} />
            </Field>
            <Field label="Email (optional)">
              <TextInput id="m-email" value={merchantEmail} onChange={setMerchantEmail} placeholder="you@example.com" error={errors.merchantEmail} type="email" autoComplete="email" />
            </Field>
            <Field label="Password" required>
              <PasswordInput id="m-password" value={merchantPassword} onChange={(e) => setMerchantPassword(e.target.value)} showStrength error={errors.merchantPassword} autoComplete="new-password" />
            </Field>
            <Field label="Confirm Password" required>
              <PasswordInput id="m-confirm" value={merchantConfirm} onChange={(e) => setMerchantConfirm(e.target.value)} placeholder="Confirm password" error={errors.merchantConfirm} autoComplete="new-password" />
            </Field>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={deliveryAvailable}
                onChange={(e) => setDeliveryAvailable(e.target.checked)}
                className="size-5 accent-zinc-900 rounded"
              />
              <span className="text-sm font-medium">Delivery available</span>
            </label>
            <button type="submit" disabled={submitting} id="merchant-register-submit" className="w-full bg-zinc-900 text-zinc-50 py-3.5 rounded-xl font-bold text-sm disabled:opacity-60 cursor-pointer">
              {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

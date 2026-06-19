import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/store';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Authenticated users → home
  useEffect(() => {
    if (user && user.role !== 'merchant_pending' && user.role !== 'merchant_rejected') {
      navigate('/home', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background gradient blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 size-[600px] rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 size-[600px] rounded-full bg-zinc-700/30 blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-lg">
        {/* Logo */}
        <div className="size-20 rounded-3xl bg-zinc-50 text-zinc-900 grid place-items-center font-mono font-black text-4xl mx-auto mb-8 shadow-2xl">
          B
        </div>

        <h1 className="text-5xl sm:text-6xl font-black tracking-tight leading-none">
          BookIt
        </h1>
        <p className="mt-4 text-zinc-400 text-lg font-medium">
          Skip the canteen queue. Pre-order food &amp; book your barber slot in seconds.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signin"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-zinc-50 text-zinc-900 text-sm font-bold hover:bg-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl ring-1 ring-zinc-700 text-zinc-50 text-sm font-bold hover:ring-zinc-500 transition-colors"
          >
            Create Account
          </Link>
        </div>

        <button
          onClick={() => navigate('/home')}
          className="mt-6 text-xs text-zinc-600 hover:text-zinc-400 transition-colors underline underline-offset-2"
        >
          Browse as guest
        </button>
      </div>

      {/* Campus stats */}
      <div className="relative z-10 mt-16 grid grid-cols-3 gap-8 max-w-sm text-center">
        {[
          { val: '14+', label: 'Canteens' },
          { val: '3+', label: 'Barbers' },
          { val: '0', label: 'Wait time' },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-3xl font-black font-mono text-amber-300">{s.val}</p>
            <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

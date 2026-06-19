import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, CreditCard, MapPin, Settings, Receipt, LogOut, ChevronRight, LifeBuoy, Check, X, Phone } from 'lucide-react';
import { MobileFrame } from '@/components/MobileFrame';
import { TopBar } from '@/components/TopBar';
import { BottomNav } from '@/components/BottomNav';
import { useAuth } from '@/lib/store';
import { readLocal, writeLocal } from '@/utils/storage';

const rows = [
  { icon: Receipt, label: 'Order history', to: '/orders' },
  { icon: Heart, label: 'Saved canteens', to: '/home' },
  { icon: CreditCard, label: 'Payment methods', to: '/profile' },
  { icon: MapPin, label: 'Addresses', to: '/profile' },
  { icon: Settings, label: 'Settings', to: '/profile' },
  { icon: LifeBuoy, label: 'Contact Admin / Support', to: '/notifications' },
];

export default function Profile() {
  const { user, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [saveMsg, setSaveMsg] = useState('');

  const openEdit = () => {
    setEditName(user?.name ?? '');
    setEditEmail(user?.email ?? '');
    setSaveMsg('');
    setEditing(true);
  };

  const cancelEdit = () => setEditing(false);

  const saveEdit = () => {
    if (!editName.trim()) return;
    const updated = { ...user, name: editName.trim(), email: editEmail.trim() };
    // writeLocal dispatches `store:campus:auth` automatically, triggering useAuth re-render
    writeLocal('campus:auth', updated);
    // Mirror change into the users array
    const users = readLocal('campus:users', []);
    writeLocal('campus:users', users.map((u) => (u.id === user.id ? updated : u)));
    setSaveMsg('Saved!');
    setTimeout(() => { setEditing(false); setSaveMsg(''); }, 800);
  };

  return (
    <MobileFrame>
      <TopBar back={false} title="Profile" />
      <div className="flex-1 overflow-y-auto px-5 pb-32">

        {/* ---- Profile card ---- */}
        {!editing ? (
          <div className="flex items-center gap-4 p-4 bg-surface ring-1 ring-border rounded-2xl">
            <div className="size-14 rounded-full bg-gradient-to-br from-zinc-400 to-zinc-700 ring-1 ring-black/5" />
            <div className="flex-1 min-w-0">
              <p className="text-base font-semibold">{user?.name ?? 'Guest'}</p>
              <p className="text-xs text-muted-foreground">{user?.email || user?.phone || 'No contact info'}</p>
              {user?.role && (
                <span className="text-[9px] uppercase tracking-widest font-mono bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded mt-1 inline-block">
                  {user.role.replace('_', ' ')}
                </span>
              )}
            </div>
            <button
              onClick={openEdit}
              className="text-[10px] uppercase tracking-widest text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
            >
              Edit
            </button>
          </div>
        ) : (
          /* ---- Edit panel ---- */
          <div className="bg-surface ring-1 ring-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Edit Profile</p>
              <div className="flex gap-2">
                {saveMsg ? (
                  <span className="text-[10px] text-emerald-600 font-semibold">{saveMsg}</span>
                ) : (
                  <>
                    <button
                      onClick={saveEdit}
                      className="size-7 rounded-lg bg-zinc-900 text-zinc-50 grid place-items-center cursor-pointer"
                      title="Save"
                    >
                      <Check className="size-3.5" />
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="size-7 rounded-lg bg-zinc-100 text-zinc-700 grid place-items-center cursor-pointer"
                      title="Cancel"
                    >
                      <X className="size-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-background ring-1 ring-border rounded-xl px-3 h-10 text-sm outline-none focus:ring-foreground transition-all"
                placeholder="Your full name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-1">Email</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full bg-background ring-1 ring-border rounded-xl px-3 h-10 text-sm outline-none focus:ring-foreground transition-all"
                placeholder="you@example.com"
              />
            </div>

            {/* Phone — read-only */}
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground block mb-1">
                Phone Number <span className="normal-case font-normal text-zinc-400">(cannot be changed)</span>
              </label>
              <div className="w-full bg-zinc-100 ring-1 ring-border rounded-xl px-3 h-10 text-sm flex items-center gap-2 text-muted-foreground select-none">
                <Phone className="size-3.5 shrink-0" />
                <span>{user?.phone || '—'}</span>
                <span className="ml-auto text-[10px] font-mono text-zinc-400">read-only</span>
              </div>
            </div>
          </div>
        )}

        {/* ---- Stats ---- */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <Stat label="Orders" value="24" />
          <Stat label="Saved" value="6" />
          <Stat label="Reviews" value="11" />
        </div>

        {/* ---- Nav rows ---- */}
        <div className="mt-6 bg-surface ring-1 ring-border rounded-2xl overflow-hidden">
          {rows.map((r, i) => {
            const Icon = r.icon;
            return (
              <Link
                key={r.label}
                to={r.to}
                className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer ${i !== rows.length - 1 ? 'border-b border-border' : ''}`}
              >
                <Icon className="size-4 text-muted-foreground" />
                <span className="text-sm flex-1">{r.label}</span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>

        <button
          onClick={signOut}
          className="mt-4 flex items-center justify-center gap-2 w-full py-3 text-xs font-medium uppercase tracking-widest text-muted-foreground cursor-pointer"
        >
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
      <BottomNav />
    </MobileFrame>
  );
}

function Stat({ label, value }) {
  return (
    <div className="p-3 bg-surface ring-1 ring-border rounded-2xl text-center">
      <div className="text-xl font-mono font-semibold">{value}</div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

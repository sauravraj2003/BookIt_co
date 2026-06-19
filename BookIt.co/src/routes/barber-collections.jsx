import { Link } from 'react-router-dom';
import { TopNav } from '@/components/web/TopNav';
import { Footer } from '@/components/web/Footer';
import { barberCollections } from '@/lib/campus-data';
import { vendors } from '@/lib/campus-data';
import { Scissors, Star, ChevronRight, Clock, Users } from 'lucide-react';

const barbers = vendors.filter((v) => v.kind === 'barber');

// Barber service type collections
const serviceTypes = [
  { id: 'haircut', title: 'Haircut', subtitle: 'Classic & modern cuts', icon: '✂️', match: /haircut/i },
  { id: 'beard', title: 'Beard Trim', subtitle: 'Shape & define', icon: '🪒', match: /beard/i },
  { id: 'shave', title: 'Hot Towel Shave', subtitle: 'Full barber experience', icon: '🧴', match: /shave|hot towel/i },
  { id: 'styling', title: 'Hair Styling', subtitle: 'Fades, textures & more', icon: '💈', match: /styling|fade/i },
  { id: 'grooming', title: 'Full Grooming', subtitle: 'Head-to-chin package', icon: '👑', match: /grooming/i },
  { id: 'wash', title: 'Hair Wash & Care', subtitle: 'Clean & conditioned', icon: '🚿', match: /wash|care/i },
];

export default function BarberCollections() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <TopNav activeTab="barbers" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 w-full">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="size-10 rounded-xl bg-zinc-900 text-zinc-50 grid place-items-center">
            <Scissors className="size-5" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Barber Collections</h1>
            <p className="text-sm text-zinc-600 mt-0.5">
              Discover barber services across campus — grouped by type and style.
            </p>
          </div>
        </div>

        {/* Back link */}
        <Link
          to="/barbers"
          className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 mt-4 mb-8 cursor-pointer"
        >
          ← Back to Barbers
        </Link>

        {/* Featured barber collections */}
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 mb-4">
          <span className="size-7 rounded-lg bg-zinc-900 text-zinc-50 text-xs grid place-items-center">✂️</span>
          Curated Picks
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {barberCollections.map((c, i) => {
            const pool = barbers.filter(c.filter);
            const gradients = [
              'from-zinc-900 to-zinc-700',
              'from-indigo-900 to-indigo-700',
              'from-slate-800 to-slate-600',
              'from-zinc-800 to-stone-700',
            ];
            return (
              <div
                key={c.id}
                className={`bg-gradient-to-br ${gradients[i % gradients.length]} rounded-2xl p-6 animate-rise`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <p className="text-2xl font-bold text-zinc-50 tracking-tight">{c.title}</p>
                <p className="text-xs text-zinc-400 mt-1 mb-4">{c.subtitle}</p>
                <p className="text-amber-400 font-mono text-sm font-semibold">{pool.length} barber shops</p>
              </div>
            );
          })}
        </div>

        {/* Service type grid */}
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 mb-4">
          <span className="size-7 rounded-lg bg-zinc-900 text-zinc-50 text-xs grid place-items-center">💈</span>
          Shop by service
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
          {serviceTypes.map((s, i) => {
            const count = barbers.filter((b) => b.tags.some((t) => s.match.test(t))).length;
            return (
              <Link
                key={s.id}
                to="/barbers"
                className="bg-white ring-1 ring-zinc-200 rounded-2xl p-5 text-center hover:shadow-md transition-shadow animate-rise cursor-pointer"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <span className="text-3xl">{s.icon}</span>
                <p className="text-sm font-bold mt-2 tracking-tight">{s.title}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{s.subtitle}</p>
                <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 mt-3">{count} shops</p>
              </Link>
            );
          })}
        </div>

        {/* All Barbers listing */}
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2 mb-4">
          <span className="size-7 rounded-lg bg-zinc-900 text-zinc-50 text-xs grid place-items-center">📍</span>
          All Barber Shops
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {barbers
            .sort((a, b) => b.rating - a.rating)
            .map((b, i) => (
              <Link
                key={b.id}
                to={`/vendor/${b.id}`}
                className="bg-white ring-1 ring-zinc-200 rounded-2xl p-4 flex gap-4 hover:shadow-md transition-shadow animate-rise cursor-pointer"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <img src={b.image} alt={b.name} className="size-20 rounded-xl object-cover ring-1 ring-zinc-200 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base tracking-tight truncate">{b.name}</h3>
                    <div className="flex items-center gap-1 bg-zinc-900 text-zinc-50 text-xs font-bold px-1.5 py-0.5 rounded shrink-0">
                      {b.rating}
                      <Star className="size-3 fill-zinc-50 stroke-zinc-50" />
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5 truncate">{b.location}</p>
                  <p className="text-xs text-zinc-400 mt-0.5 truncate italic">{b.tagline}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-zinc-600">
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3" /> {b.queue} waiting
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" /> ~{b.avgPrep}m
                    </span>
                    <span className={`font-semibold ${b.open ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {b.open ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {b.tags.slice(0, 3).map((t) => (
                      <span key={t} className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                </div>
                <ChevronRight className="size-4 text-zinc-400 self-center shrink-0" />
              </Link>
            ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}

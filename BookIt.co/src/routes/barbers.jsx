import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal, Star, Scissors, Zap, Shield } from 'lucide-react';
import { TopNav } from '@/components/web/TopNav';
import { VendorCard } from '@/components/web/VendorCard';
import { Footer } from '@/components/web/Footer';
import { ActiveTicketWidget } from '@/components/web/ActiveTicketWidget';
import { vendors, barberCollections, ratingFilters } from '@/lib/campus-data';

// Barber-specific filter options — fully independent from canteen filters
const barberFilters = [
  { id: 'open-now', label: 'Open Now' },
  { id: 'high-rewards', label: 'High Rewards' },
  { id: 'classic-cuts', label: 'Classic Cuts' },
  { id: 'beard-grooming', label: 'Beard & Grooming' },
];

// Barber-specific collection imagery using distinct visual indicators
const collectionStyles = [
  { gradient: 'from-zinc-900 to-zinc-700', accent: 'text-amber-400', icon: Scissors },
  { gradient: 'from-indigo-900 to-indigo-700', accent: 'text-indigo-300', icon: Zap },
  { gradient: 'from-slate-800 to-slate-600', accent: 'text-slate-300', icon: Shield },
  { gradient: 'from-zinc-800 to-stone-700', accent: 'text-amber-300', icon: Scissors },
];

export default function Barbers() {
  const [activeFilters, setActiveFilters] = useState([]);
  const [rating, setRating] = useState('any');
  const [visible, setVisible] = useState(8);
  const sentinel = useRef(null);

  const minRating = ratingFilters.find((r) => r.id === rating)?.min ?? 0;

  // Only barber vendors — completely isolated from canteen data
  const filtered = useMemo(() => {
    let list = vendors.filter((v) => v.kind === 'barber');
    if (minRating > 0) list = list.filter((v) => v.rating >= minRating);
    if (activeFilters.includes('open-now')) list = list.filter((v) => v.open);
    if (activeFilters.includes('high-rewards')) list = [...list].sort((a, b) => b.rewardsRate - a.rewardsRate);
    if (activeFilters.includes('classic-cuts')) list = list.filter((v) => v.tags.some((t) => /haircut/i.test(t)));
    if (activeFilters.includes('beard-grooming')) list = list.filter((v) => v.tags.some((t) => /beard|grooming/i.test(t)));
    return list;
  }, [activeFilters, minRating]);

  const allBarbers = vendors.filter((v) => v.kind === 'barber');

  useEffect(() => {
    if (!sentinel.current) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) setVisible((n) => Math.min(filtered.length, n + 6));
    });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [filtered.length]);

  const toggle = (id) => setActiveFilters((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
      <TopNav activeTab="barbers" />

      {/* Barber Collections — independent from canteen collections */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-zinc-900 text-zinc-50 text-xs font-mono uppercase tracking-widest px-3 py-1.5 rounded-full mb-3">
                <Scissors className="size-3.5" /> Barber Marketplace
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">Barber Collections</h2>
              <p className="text-sm sm:text-base text-zinc-600 max-w-2xl">
                Find the perfect style — curated barber services across campus.
              </p>
            </div>
            <Link
              to="/barber-collections"
              className="text-sm font-semibold text-zinc-900 inline-flex items-center gap-1 hover:underline self-start sm:self-auto cursor-pointer"
            >
              All Barber Collections <ChevronRight className="size-4" />
            </Link>
          </div>

          {/* Barber collection cards — styled differently from canteen */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {barberCollections.map((c, i) => {
              const pool = allBarbers.filter(c.filter);
              const style = collectionStyles[i % collectionStyles.length];
              const IconComp = style.icon;
              return (
                <Link
                  key={c.id}
                  to="/barber-collections"
                  className={`relative rounded-2xl overflow-hidden ring-1 ring-zinc-900/5 group animate-rise bg-gradient-to-br ${style.gradient} p-6 min-h-[160px] flex flex-col justify-between cursor-pointer`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div>
                    <div className={`inline-flex items-center justify-center size-10 rounded-xl bg-white/10 mb-3`}>
                      <IconComp className={`size-5 ${style.accent}`} />
                    </div>
                    <h3 className="text-lg font-bold text-zinc-50 leading-tight">{c.title}</h3>
                    <p className="text-xs text-zinc-300 mt-1">{c.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className={`text-xs font-mono font-semibold ${style.accent}`}>
                      {pool.length} barbers
                    </span>
                    <ChevronRight className="size-4 text-zinc-400 group-hover:text-zinc-100 transition-colors" />
                  </div>
                  <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors" />
                </Link>
              );
            })}
          </div>

          {/* Barber services highlight strip */}
          <div className="mt-8 bg-white ring-1 ring-zinc-200 rounded-2xl p-5 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <h3 className="text-base font-bold tracking-tight mb-1 flex items-center gap-2">
                <Scissors className="size-4 text-zinc-500" /> What's included
              </h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {['Haircut', 'Beard Trim', 'Hot Towel Shave', 'Hair Styling', 'Fade Cut', 'Hair Wash'].map((tag) => (
                  <span key={tag} className="text-xs font-medium bg-zinc-100 text-zinc-700 px-3 py-1.5 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-6 text-center shrink-0">
              <div>
                <p className="text-2xl font-bold font-mono">{allBarbers.length}</p>
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">Barbers</p>
              </div>
              <div className="w-px h-10 bg-zinc-200" />
              <div>
                <p className="text-2xl font-bold font-mono">{allBarbers.filter(v => v.open).length}</p>
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">Open Now</p>
              </div>
              <div className="w-px h-10 bg-zinc-200" />
              <div>
                <p className="text-2xl font-bold font-mono">₹50+</p>
                <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">Starting at</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Barber filter bar — independent from canteen filters */}
      <section className="bg-white border-y border-zinc-200 sticky top-[129px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex gap-3 overflow-x-auto no-scrollbar">
          <button className="px-4 py-2 rounded-full text-sm font-medium ring-1 ring-zinc-300 inline-flex items-center gap-2 bg-white text-zinc-700 whitespace-nowrap cursor-pointer">
            <SlidersHorizontal className="size-3.5" /> Filters
          </button>
          {barberFilters.map((f) => (
            <button
              key={f.id}
              onClick={() => toggle(f.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium ring-1 whitespace-nowrap transition-colors cursor-pointer ${activeFilters.includes(f.id) ? 'bg-zinc-900 text-zinc-50 ring-zinc-900' : 'bg-white text-zinc-700 ring-zinc-200 hover:ring-zinc-900'}`}
            >
              {f.label}
            </button>
          ))}
          <div className="w-px bg-zinc-200 mx-1 shrink-0" />
          {ratingFilters.map((r) => (
            <button
              key={r.id}
              onClick={() => setRating(r.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium ring-1 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${rating === r.id ? 'bg-amber-500 text-zinc-900 ring-amber-500' : 'bg-white text-zinc-700 ring-zinc-200 hover:ring-amber-500'}`}
            >
              <Star className={`size-3.5 ${rating === r.id ? 'fill-zinc-900' : 'fill-amber-400 stroke-amber-500'}`} />
              {r.label}
            </button>
          ))}
        </div>
      </section>

      {/* Barber vendor grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 pb-20 flex-1 w-full">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
          All Barbers on Campus
        </h2>
        <p className="text-sm text-zinc-500 mb-6">Book a slot, skip the wait.</p>
        {filtered.length === 0 ? (
          <div className="bg-white ring-1 ring-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
            No barbers match your filters. Try clearing some.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {filtered.slice(0, visible).map((v, i) => (
              <VendorCard key={v.id} vendor={v} index={i} />
            ))}
          </div>
        )}
        {visible < filtered.length && (
          <div ref={sentinel} className="h-16 grid place-items-center text-xs text-zinc-500 mt-8">Loading more…</div>
        )}
      </section>

      <Footer />
      <ActiveTicketWidget />
    </div>
  );
}

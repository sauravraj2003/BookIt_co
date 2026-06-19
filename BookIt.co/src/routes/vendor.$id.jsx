import { useState } from 'react';
import { toast } from 'sonner';
import { Link, useParams } from 'react-router-dom';
import { Star, Users, Clock, Coins, X, Plus } from 'lucide-react';
import { TopNav } from '@/components/web/TopNav';
import { AdSlot } from '@/components/web/AdSlot';
import { getVendor, menuByVendor } from '@/lib/campus-data';
import { useCart, useVendorQueue } from '@/lib/store';

export default function VendorDetail() {
  const { id } = useParams();
  const vendor = getVendor(id);
  const menu = vendor ? menuByVendor(id) : [];
  const { add } = useCart();
  const { get } = useVendorQueue();
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState(1);

  if (!vendor) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-600 mb-4">Vendor not found.</p>
          <Link to="/home" className="text-sm font-semibold underline">Back to home</Link>
        </div>
      </div>
    );
  }

  const liveQueue = get(vendor.id) ?? vendor.queue;
  const liveWait = vendor.avgPrep + liveQueue * 2;

  const openModal = (item) => { setSelected(item); setNotes(''); setQty(1); };

  const confirm = () => {
    if (!selected) return;
    add({
      id: `${selected.id}-${Date.now()}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      name: selected.name,
      price: selected.price,
      prep: selected.prep,
      qty,
      notes: notes || undefined,
      image: selected.image,
    });
    toast.success(`${qty} × ${selected.name} added to cart`);
    setSelected(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <TopNav activeTab={vendor.kind === 'canteen' ? 'canteens' : 'barbers'} />

      {/* Hero banner — full width, no map sidebar */}
      <div className="relative aspect-[5/2] sm:aspect-[16/5] max-h-96 overflow-hidden">
        <img src={vendor.image} alt={vendor.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/90 via-zinc-900/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-8 text-zinc-50">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">{vendor.name}</h1>
          <p className="text-zinc-300 text-sm mt-2">{vendor.tagline} · {vendor.location}</p>
          <div className="flex flex-wrap items-center gap-3 mt-4 text-xs">
            <span className="bg-emerald-600 px-2 py-1 rounded font-semibold flex items-center gap-1.5">
              <Star className="size-3 fill-zinc-50" /> {vendor.rating} ({vendor.reviews})
            </span>
            <span className="bg-zinc-900/80 px-2 py-1 rounded font-semibold flex items-center gap-1.5">
              <Users className="size-3" /> {liveQueue} in queue
            </span>
            <span className="bg-zinc-900/80 px-2 py-1 rounded font-semibold flex items-center gap-1.5">
              <Clock className="size-3" /> Avg prep {vendor.avgPrep}m · ETA ~{liveWait}m
            </span>
            <span className="bg-amber-300 text-zinc-900 px-2 py-1 rounded font-semibold flex items-center gap-1.5">
              <Coins className="size-3" /> {vendor.rewardsRate}× Campus Coins
            </span>
          </div>
        </div>
      </div>

      {/* Menu — full available width, 3-column layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">Menu</h2>
          <Link to="/checkout" className="inline-block bg-zinc-900 text-zinc-50 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
            Go to cart
          </Link>
        </div>

        {/* 3-column grid: 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.map((item) => (
            <div key={item.id} className="bg-white ring-1 ring-zinc-200 rounded-2xl p-4 flex gap-4">
              <img src={item.image} alt={item.name} className="size-24 rounded-xl object-cover ring-1 ring-zinc-200 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-sm leading-snug">{item.name}</h3>
                  <span className="font-mono font-bold text-sm shrink-0">₹{item.price}</span>
                </div>
                <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{item.desc}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-widest">{item.prep}m prep</span>
                  <button
                    onClick={() => openModal(item)}
                    className="text-xs font-semibold bg-zinc-900 text-zinc-50 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="size-3" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Ad slot below menu — full width */}
        <AdSlot id={`vendor-${vendor.id}`} format="banner" className="mt-8" />
      </section>

      {/* Add to cart modal */}
      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/50 backdrop-blur-sm p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-bold tracking-tight">{selected.name}</h3>
                <p className="text-sm text-zinc-500 mt-1">{selected.desc}</p>
              </div>
              <button onClick={() => setSelected(null)} className="size-9 rounded-xl bg-zinc-100 grid place-items-center cursor-pointer"><X className="size-4" /></button>
            </div>
            <div className="mt-6">
              <label className="text-xs font-semibold uppercase tracking-widest text-zinc-600">Special instructions</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Make it spicy, no onion…"
                rows={3}
                maxLength={200}
                className="mt-2 w-full bg-zinc-50 ring-1 ring-zinc-200 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
            <div className="mt-6 flex items-center justify-between">
              <div className="inline-flex items-center bg-zinc-100 rounded-xl">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="size-10 grid place-items-center cursor-pointer">−</button>
                <span className="w-10 text-center font-mono font-semibold">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} className="size-10 grid place-items-center cursor-pointer">+</button>
              </div>
              <button onClick={confirm} className="bg-zinc-900 text-zinc-50 px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer">
                Add · ₹{selected.price * qty}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, MapPin, ChevronDown, User, ShoppingBag, Utensils, Scissors, LogOut, X } from 'lucide-react';
import { useAuth, useCart } from '@/lib/store';
import { NotificationBell } from '@/components/web/NotificationBell';
import { globalSearch } from '@/lib/campus-data';

export function TopNav({ activeTab = 'canteens' }) {
  const { user, signOut } = useAuth();
  const { lines } = useCart();
  const location = useLocation();
  const cartCount = lines.reduce((s, l) => s + l.qty, 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  // Determine active tab from location — covers /barbers and all /barber-* sub-routes
  const currentTab = (location.pathname === '/barbers' || location.pathname.startsWith('/barber'))
    ? 'barbers'
    : 'canteens';

  // Debounced search (300ms)
  const handleSearch = (q) => {
    setSearchQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim() || q.length < 2) {
      setSearchResults(null);
      return;
    }
    debounceRef.current = setTimeout(() => {
      const results = globalSearch(q);
      setSearchResults(results);
    }, 300);
  };

  // Close search on outside click
  useEffect(() => {
    const handle = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
        setSearchResults(null);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  return (
    <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center gap-3 sm:gap-6">
        {/* Logo */}
        <Link to="/home" className="flex items-center gap-2 shrink-0">
          <div className="size-9 rounded-xl bg-zinc-900 text-zinc-50 grid place-items-center font-mono font-bold">B</div>
          <span className="hidden sm:block text-xl font-bold tracking-tight">BookIt</span>
        </Link>

        {/* Search bar */}
        <div ref={searchRef} className="flex-1 min-w-0 hidden md:block relative">
          <div className="flex items-center gap-0 bg-white ring-1 ring-zinc-200 rounded-xl shadow-sm h-12 overflow-hidden">
            <div className="flex items-center gap-2 px-4 h-full border-r border-zinc-200 min-w-0 cursor-pointer">
              <MapPin className="size-4 text-zinc-900 shrink-0" />
              <span className="text-sm font-medium truncate">Main Campus</span>
              <ChevronDown className="size-4 text-zinc-500 shrink-0" />
            </div>
            <div className="flex items-center gap-2 px-4 flex-1 min-w-0">
              <Search className="size-4 text-zinc-500 shrink-0" />
              <input
                className="text-sm bg-transparent outline-none flex-1 min-w-0 placeholder:text-zinc-500"
                placeholder="Search canteen, barber, or a dish…"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => setShowSearch(true)}
              />
              {searchQuery && (
                <button onClick={() => { setSearchQuery(''); setSearchResults(null); }} className="text-zinc-400 hover:text-zinc-700 cursor-pointer">
                  <X className="size-4" />
                </button>
              )}
            </div>
          </div>

          {/* Search results dropdown — listing format sorted by rating */}
          {showSearch && searchResults && (
            <div className="absolute top-14 left-0 right-0 bg-white ring-1 ring-zinc-200 rounded-2xl shadow-xl max-h-[480px] overflow-y-auto z-50 p-2">
              {searchResults.vendors.length === 0 && searchResults.items.length === 0 ? (
                <p className="text-sm text-zinc-500 px-3 py-6 text-center">No results found for "{searchQuery}"</p>
              ) : (
                <>
                  {searchResults.vendors.length > 0 && (
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono px-3 py-2">
                        Venues · {searchResults.vendors.length} results
                      </p>
                      {searchResults.vendors.map((v) => (
                        <Link
                          key={v.id}
                          to={`/vendor/${v.id}`}
                          onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults(null); }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-50 cursor-pointer"
                        >
                          <div className={`size-9 rounded-xl text-white text-xs grid place-items-center shrink-0 ${v.kind === 'barber' ? 'bg-indigo-600' : 'bg-zinc-800'}`}>
                            {v.kind === 'barber' ? <Scissors className="size-4" /> : <Utensils className="size-4" />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate">{v.name}</p>
                            <p className="text-xs text-zinc-500 truncate">{v.location} · {v.kind === 'barber' ? 'Barber' : 'Canteen'}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-bold font-mono bg-zinc-900 text-zinc-50 px-1.5 py-0.5 rounded">
                              {v.rating}★
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${v.open ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>
                              {v.open ? 'Open' : 'Closed'}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.items.length > 0 && (
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-mono px-3 py-2 mt-1">
                        Items · {searchResults.items.length} results
                      </p>
                      {searchResults.items.map((m) => (
                        <Link
                          key={m.id}
                          to={`/vendor/${m.vendorId}`}
                          onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults(null); }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-50 cursor-pointer"
                        >
                          {m.image && <img src={m.image} alt="" className="size-11 rounded-xl object-cover ring-1 ring-zinc-200 shrink-0" />}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate">{m.name}</p>
                            <p className="text-xs text-zinc-500 truncate">{m.vendorName}</p>
                            {m.rating && (
                              <p className="text-[10px] text-amber-600 font-medium mt-0.5">{m.rating}★ rating</p>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="font-mono text-sm font-bold text-zinc-900">₹{m.price}</span>
                            <p className="text-[10px] text-zinc-400 mt-0.5">{m.prep}m prep</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Right nav items */}
        <div className="hidden lg:flex items-center gap-5 shrink-0 text-sm">
          {user?.role === 'admin' && (
            <Link to="/admin" className="font-semibold text-zinc-900 hover:underline">Admin</Link>
          )}
          {user?.role === 'merchant' && (
            <Link to="/merchant" className="font-semibold text-zinc-900 hover:underline">Dashboard</Link>
          )}
          {user?.role === 'merchant_pending' && (
            <span className="text-xs px-2 py-1 rounded-md bg-amber-100 text-amber-900 font-medium">Pending Approval</span>
          )}
          <Link to="/checkout" className="relative text-zinc-700 hover:text-zinc-900 cursor-pointer" aria-label="Cart">
            <ShoppingBag className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-zinc-900 text-zinc-50 text-[10px] font-bold rounded-full size-4 grid place-items-center">
                {cartCount}
              </span>
            )}
          </Link>
          <NotificationBell />
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-2 text-zinc-700 hover:text-zinc-900 cursor-pointer">
                <User className="size-5" />
                <span className="text-sm font-medium hidden xl:inline">{user.name}</span>
              </Link>
              <button onClick={signOut} className="text-zinc-500 hover:text-zinc-900 cursor-pointer" title="Sign out">
                <LogOut className="size-4" />
              </button>
            </div>
          ) : (
            <Link to="/signin" className="px-4 py-2 rounded-lg bg-zinc-900 text-zinc-50 text-sm font-semibold cursor-pointer">
              Sign in
            </Link>
          )}
        </div>
      </div>

      {/* Canteens / Barbers tab bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex gap-2 sm:gap-8 overflow-x-auto no-scrollbar">
          <TabLink to="/home" active={currentTab === 'canteens'} Icon={Utensils} label="Canteens" />
          <TabLink to="/barbers" active={currentTab === 'barbers'} Icon={Scissors} label="Barbers" />
        </div>
      </div>
    </header>
  );
}

function TabLink({ to, active, Icon, label }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 py-4 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${active ? 'border-zinc-900 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}
    >
      <span className={`size-9 rounded-full grid place-items-center ${active ? 'bg-zinc-900 text-zinc-50' : 'bg-zinc-100 text-zinc-700'}`}>
        <Icon className="size-4" />
      </span>
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TopNav } from '@/components/web/TopNav';
import { useAuth } from '@/lib/store';
import { useNotifications } from '@/lib/extras';
import { Bell, Trash2, Utensils, Scissors } from 'lucide-react';

// Tab configuration — controls which module tab is shown
const TABS = [
  { id: 'canteen', label: 'Canteen', icon: Utensils },
  { id: 'barber', label: 'Barber', icon: Scissors },
];

export default function NotificationsPage() {
  const { user } = useAuth();
  const { all, markAllRead, clear, unread } = useNotifications(user?.id);
  const [searchParams, setSearchParams] = useSearchParams();

  // Active tab driven by ?tab= query param so it survives TopNav navigation
  // Defaults to 'canteen' if not set or coming from canteen context
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'canteen';

  const setTab = (id) => setSearchParams({ tab: id }, { replace: true });

  // Auto-mark all as read when page opens
  useEffect(() => {
    if (user && unread > 0) markAllRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <TopNav />
        <div className="max-w-md mx-auto py-20 text-center">
          <h1 className="text-2xl font-bold">Sign in to see notifications</h1>
          <Link to="/signin" className="mt-4 inline-block bg-zinc-900 text-zinc-50 px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  // Filter notifications by module.
  // Existing notifications without a `module` field are treated as 'canteen' (backward-compat).
  const tabNotifications = all.filter((n) => {
    const mod = n.module ?? 'canteen';
    return mod === activeTab;
  });

  return (
    <div className="min-h-screen bg-zinc-50">
      <TopNav />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {/* Header row */}
        <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="text-sm text-zinc-600 mt-1">{all.length} total notification{all.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={clear}
            className="text-xs font-semibold inline-flex items-center gap-1.5 px-3 py-2 ring-1 ring-rose-200 text-rose-700 rounded-xl cursor-pointer"
          >
            <Trash2 className="size-3.5" /> Clear all
          </button>
        </div>

        {/* Module tabs — Canteen / Barber, fully isolated */}
        <div className="flex gap-2 mb-6 border-b border-zinc-200">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const count = all.filter((n) => (n.module ?? 'canteen') === tab.id).length;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition-colors cursor-pointer -mb-px ${
                  isActive
                    ? 'border-zinc-900 text-zinc-900'
                    : 'border-transparent text-zinc-500 hover:text-zinc-700'
                }`}
              >
                <Icon className="size-4" />
                {tab.label}
                {count > 0 && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${isActive ? 'bg-zinc-900 text-zinc-50' : 'bg-zinc-200 text-zinc-600'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Notification list for the active tab */}
        {tabNotifications.length === 0 ? (
          <div className="bg-white ring-1 ring-zinc-200 rounded-2xl p-10 text-center">
            <Bell className="size-8 text-zinc-300 mx-auto" />
            <p className="text-sm text-zinc-500 mt-3">
              No {TABS.find((t) => t.id === activeTab)?.label} notifications yet.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {tabNotifications.map((n) => {
              const item = (
                <div className="p-4 ring-1 rounded-2xl flex gap-3 transition-colors bg-white ring-zinc-200">
                  <div className={`size-10 rounded-xl grid place-items-center shrink-0 ${
                    n.kind === 'order' ? 'bg-emerald-100 text-emerald-700'
                    : n.kind === 'transfer' ? 'bg-blue-100 text-blue-700'
                    : n.kind === 'admin' ? 'bg-amber-100 text-amber-800'
                    : n.module === 'barber' ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-zinc-100 text-zinc-700'
                  }`}>
                    {n.module === 'barber' ? <Scissors className="size-4" /> : <Bell className="size-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3 items-baseline">
                      <p className="font-semibold text-sm">{n.title}</p>
                      <span className="text-[10px] text-zinc-500 whitespace-nowrap">
                        {new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 mt-0.5">{n.body}</p>
                  </div>
                </div>
              );
              return (
                <li key={n.id}>
                  {n.href ? <Link to={n.href} className="cursor-pointer">{item}</Link> : item}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

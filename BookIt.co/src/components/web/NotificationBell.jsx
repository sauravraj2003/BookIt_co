import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '@/lib/store';
import { useNotifications } from '@/lib/extras';

export function NotificationBell() {
  const { user } = useAuth();
  const { unread } = useNotifications(user?.id);
  const location = useLocation();

  // Navigate to the correct notification tab based on current section.
  // If on any barber route → open barber tab. Otherwise → canteen tab.
  const isBarberSection = location.pathname === '/barbers' || location.pathname.startsWith('/barber');
  const notifHref = `/notifications?tab=${isBarberSection ? 'barber' : 'canteen'}`;

  return (
    <Link to={notifHref} className="relative text-zinc-700 hover:text-zinc-900 cursor-pointer" aria-label="Notifications">
      <Bell className="size-5" />
      {unread > 0 && (
        <span className="absolute -top-2 -right-2 bg-rose-600 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 grid place-items-center">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}

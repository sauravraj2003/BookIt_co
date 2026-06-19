/**
 * Extended mock stores: notifications, support tickets, token management.
 *
 * @typedef {Object} AppNotification
 * @property {string} id
 * @property {string} userId
 * @property {string} title
 * @property {string} body
 * @property {'order'|'transfer'|'schedule'|'vendor'|'admin'|'system'} kind
 * @property {number} at
 * @property {boolean} read
 * @property {string} [href]
 *
 * @typedef {'technical'|'payment'|'vendor'|'barber'|'feature'|'feedback'} TicketCategory
 *
 * @typedef {Object} Ticket
 * @property {string} id
 * @property {string} userId
 * @property {string} userName
 * @property {string} subject
 * @property {TicketCategory} category
 * @property {string} message
 * @property {string} [voiceUrl]
 * @property {string} [attachmentName]
 * @property {'open'|'in_progress'|'resolved'|'closed'} status
 * @property {number} at
 * @property {{ from: 'user'|'admin', text: string, at: number }[]} replies
 */

import { useStoreKey } from './store-helpers';

// ---- NOTIFICATIONS ----
const NOTIF_KEY = 'campus:notifications';

export function useNotifications(userId) {
  const [all, setAll] = useStoreKey(NOTIF_KEY, []);
  const mine = userId ? all.filter((n) => n.userId === userId) : all;
  const unread = mine.filter((n) => !n.read).length;

  const push = (n) => {
    const item = {
      ...n,
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: Date.now(),
      read: false,
    };
    setAll((prev) => [item, ...prev].slice(0, 200));
    return item;
  };

  const markRead = (id) =>
    setAll((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () =>
    setAll((prev) => prev.map((n) => (userId && n.userId !== userId ? n : { ...n, read: true })));

  const clear = () => setAll((prev) => prev.filter((n) => userId && n.userId !== userId));

  return { all: mine, unread, push, markRead, markAllRead, clear };
}

// ---- SUPPORT TICKETS ----
const TICKET_KEY = 'campus:tickets';

export function useTickets(userId) {
  const [tickets, setTickets] = useStoreKey(TICKET_KEY, []);
  const mine = userId ? tickets.filter((t) => t.userId === userId) : tickets;

  const open = (t) => {
    const item = { ...t, id: `tk-${Date.now()}`, at: Date.now(), status: 'open', replies: [] };
    setTickets((prev) => [item, ...prev]);
    return item;
  };

  const setStatus = (id, status) =>
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));

  const reply = (id, from, text) =>
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, replies: [...t.replies, { from, text, at: Date.now() }] } : t)),
    );

  return { tickets: mine, all: tickets, open, setStatus, reply };
}

// ---- TOKEN MANAGEMENT ----
export const TOKEN_MGMT_WINDOW_MS = 10 * 60 * 1000;

export function canManageToken(o) {
  if (!o) return false;
  if (['cancelled', 'rejected', 'picked_up'].includes(o.status)) return false;
  return Date.now() - o.createdAt <= TOKEN_MGMT_WINDOW_MS;
}

export function tokenWindowSecondsLeft(o) {
  return Math.max(0, Math.floor((o.createdAt + TOKEN_MGMT_WINDOW_MS - Date.now()) / 1000));
}

// ---- TOKEN AUDIT ----
const AUDIT_KEY = 'campus:token_audit';

export function useTokenAudit() {
  const [audit, setAudit] = useStoreKey(AUDIT_KEY, []);

  const log = (entry) => {
    const item = { ...entry, id: `aud-${Date.now()}`, at: Date.now() };
    setAudit((prev) => [item, ...prev].slice(0, 500));
  };

  return { audit, log };
}

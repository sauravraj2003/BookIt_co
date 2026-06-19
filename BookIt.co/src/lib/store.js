/**
 * localStorage-backed mock store for auth, cart, orders, merchant apps, rewards.
 * Structure mirrors what would be a real backend schema — ready for FastAPI swap.
 *
 * @typedef {'guest'|'user'|'merchant_pending'|'merchant_rejected'|'merchant'|'admin'} Role
 *
 * @typedef {Object} AuthUser
 * @property {string} id
 * @property {string} phone
 * @property {string} name
 * @property {string} [email]
 * @property {Role} role
 * @property {string} [vendorId]
 * @property {string} [canteenName]
 * @property {boolean} [deliveryAvailable]
 *
 * @typedef {Object} CartLine
 * @property {string} id
 * @property {string} vendorId
 * @property {string} vendorName
 * @property {string} name
 * @property {number} price
 * @property {number} prep
 * @property {number} qty
 * @property {string} [notes]
 * @property {string} [image]
 *
 * @typedef {'pending'|'accepted'|'preparing'|'ready'|'picked_up'|'rejected'|'cancelled'} OrderStatus
 *
 * @typedef {Object} Order
 * @property {string} id
 * @property {number} token
 * @property {string} userId
 * @property {string} userName
 * @property {string} vendorId
 * @property {string} vendorName
 * @property {CartLine[]} lines
 * @property {number} total
 * @property {'now'|'30m'|'60m'} schedule
 * @property {OrderStatus} status
 * @property {number} createdAt
 * @property {number} acceptDeadline
 * @property {number} etaMinutes
 * @property {number} queuePosition
 * @property {string} [notes]
 * @property {'campus-card'|'upi'} paymentMethod
 *
 * @typedef {Object} MerchantApplication
 * @property {string} id
 * @property {string} userId
 * @property {string} userName
 * @property {string} phone
 * @property {string} [email]
 * @property {string} ownerName
 * @property {string} vendorName
 * @property {'canteen'|'barber'} vendorKind
 * @property {string} location
 * @property {boolean} deliveryAvailable
 * @property {'pending'|'approved'|'rejected'} status
 * @property {number} createdAt
 *
 * @typedef {Object} RewardTxn
 * @property {string} id
 * @property {string} userId
 * @property {number} amount
 * @property {string} reason
 * @property {number} at
 */

import { useEffect, useState, useCallback } from 'react';
import { readLocal, writeLocal } from '../utils/storage';

const KEYS = {
  auth: 'campus:auth',
  cart: 'campus:cart',
  orders: 'campus:orders',
  apps: 'campus:merchant_apps',
  approved: 'campus:approved_merchants',
  rewards: 'campus:rewards',
  menus: 'campus:menus',
  queues: 'campus:queues',
  users: 'campus:users',
};

// ---- Low-level store hook ----
function useStoreKey(key, fallback) {
  const [val, setVal] = useState(() => readLocal(key, fallback));

  useEffect(() => {
    const onChange = () => setVal(readLocal(key, fallback));
    const onStorage = (e) => {
      if (e.key === key) setVal(readLocal(key, fallback));
    };
    window.addEventListener(`store:${key}`, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(`store:${key}`, onChange);
      window.removeEventListener('storage', onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (v) => {
      const next = typeof v === 'function' ? v(readLocal(key, fallback)) : v;
      writeLocal(key, next);
      setVal(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [val, set];
}

// ---- AUTH ----
const SEEDED_ADMIN = {
  id: 'admin-1',
  phone: '0000000000',
  email: 'admin@campus',
  name: 'Campus Admin',
  role: 'admin',
};

export function useAuth() {
  const [user, setUser] = useStoreKey(KEYS.auth, null);

  /**
   * Sign in with phone + password (mock — checks local user DB).
   * @param {string} phone
   * @param {string} _password
   * @returns {AuthUser | null}
   */
  const signIn = (phone, _password) => {
    // Admin shortcut
    if (phone.trim() === '0000000000' || phone.trim() === 'admin@campus') {
      setUser(SEEDED_ADMIN);
      return SEEDED_ADMIN;
    }
    // Look up by phone in local user DB
    const users = readLocal(KEYS.users, []);
    const found = users.find((u) => u.phone === phone.trim().replace(/\D/g, ''));
    if (found) {
      setUser(found);
      return found;
    }
    return null;
  };

  /**
   * Register a new user account.
   * @param {{ name: string, phone: string, email?: string, password: string, role: Role }} data
   * @returns {AuthUser}
   */
  const signUpUser = ({ name, phone, email, password: _password }) => {
    const u = {
      id: `u-${Date.now()}`,
      phone: phone.replace(/\D/g, ''),
      email: email || '',
      name,
      role: 'user',
    };
    const users = readLocal(KEYS.users, []);
    const next = [...users.filter((x) => x.phone !== u.phone), u];
    writeLocal(KEYS.users, next);
    setUser(u);
    return u;
  };

  /**
   * Register a new merchant account.
   * @param {{ ownerName: string, canteenName: string, phone: string, email?: string, password: string, deliveryAvailable: boolean }} data
   * @returns {AuthUser}
   */
  const signUpMerchant = ({ ownerName, canteenName, phone, email, deliveryAvailable }) => {
    const u = {
      id: `m-${Date.now()}`,
      phone: phone.replace(/\D/g, ''),
      email: email || '',
      name: ownerName,
      canteenName,
      deliveryAvailable: Boolean(deliveryAvailable),
      role: 'merchant_pending',
    };
    const users = readLocal(KEYS.users, []);
    const next = [...users.filter((x) => x.phone !== u.phone), u];
    writeLocal(KEYS.users, next);

    // Also create a merchant application record
    const apps = readLocal(KEYS.apps, []);
    const app = {
      id: `app-${Date.now()}`,
      userId: u.id,
      userName: u.name,
      phone: u.phone,
      email: u.email,
      ownerName: u.name,
      vendorName: canteenName,
      vendorKind: 'canteen',
      location: '',
      deliveryAvailable: Boolean(deliveryAvailable),
      status: 'pending',
      createdAt: Date.now(),
    };
    writeLocal(KEYS.apps, [app, ...apps]);

    // Do NOT set user — merchant_pending cannot login
    return u;
  };

  const signOut = () => {
    setUser(null);
    // Clear cart on logout
    writeLocal(KEYS.cart, []);
  };

  const updateRole = (role, vendorId) => {
    if (!user) return;
    const updated = { ...user, role, ...(vendorId ? { vendorId } : {}) };
    setUser(updated);
    // Update users array too
    const users = readLocal(KEYS.users, []);
    writeLocal(KEYS.users, users.map((u) => (u.id === user.id ? updated : u)));
  };

  return { user, signIn, signUpUser, signUpMerchant, signOut, updateRole };
}

// ---- CART ----
export function useCart() {
  const [lines, setLines] = useStoreKey(KEYS.cart, []);

  const add = (line) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === line.id);
      if (existing) {
        return prev.map((l) => (l.id === line.id ? { ...l, qty: l.qty + (line.qty ?? 1) } : l));
      }
      return [...prev, { ...line, qty: line.qty ?? 1 }];
    });
  };

  const setQty = (id, qty) =>
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty } : l))));

  const remove = (id) => setLines((prev) => prev.filter((l) => l.id !== id));
  const clear = () => setLines([]);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);

  return { lines, add, setQty, remove, clear, total };
}

// ---- ORDERS ----
export function useOrders() {
  const [orders, setOrders] = useStoreKey(KEYS.orders, []);

  const place = (o) => {
    const now = Date.now();
    const token = 40 + (orders.length % 200) + Math.floor(Math.random() * 60);
    const queuePosition = Math.max(1, Math.floor(Math.random() * 5));
    const order = {
      ...o,
      id: `ord-${now}`,
      token,
      createdAt: now,
      status: 'pending',
      acceptDeadline: now + 60_000,
      queuePosition,
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  };

  const update = (id, patch) =>
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));

  const byUser = (uid) => orders.filter((o) => o.userId === uid);
  const byVendor = (vid) => orders.filter((o) => o.vendorId === vid);
  const active = (uid) => orders.find((o) => o.userId === uid && ['pending', 'accepted', 'preparing', 'ready'].includes(o.status));

  return { orders, place, update, byUser, byVendor, active };
}

// ---- MERCHANT APPLICATIONS ----
export function useMerchantApps() {
  const [apps, setApps] = useStoreKey(KEYS.apps, []);

  const submit = (app) => {
    const a = { ...app, id: `app-${Date.now()}`, status: 'pending', createdAt: Date.now() };
    setApps((prev) => [a, ...prev]);
    return a;
  };

  const decide = (id, status) =>
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  return { apps, submit, decide };
}

// ---- REWARDS ----
export function useRewards(userId) {
  const [txns, setTxns] = useStoreKey(KEYS.rewards, []);
  const balance = txns.filter((t) => !userId || t.userId === userId).reduce((s, t) => s + t.amount, 0);

  const earn = (uid, amount, reason) => {
    const t = { id: `rw-${Date.now()}`, userId: uid, amount, reason, at: Date.now() };
    setTxns((prev) => [t, ...prev]);
    return t;
  };

  const mine = userId ? txns.filter((t) => t.userId === userId) : [];
  return { txns: mine, balance, earn };
}

// ---- VENDOR QUEUE ----
export function useVendorQueue(vendorId) {
  const [queues, setQueues] = useStoreKey(KEYS.queues, {});
  const set = (vid, n) => setQueues((prev) => ({ ...prev, [vid]: n }));
  const get = (vid) => queues[vid];
  return { queues, set, get, current: vendorId ? queues[vendorId] : undefined };
}

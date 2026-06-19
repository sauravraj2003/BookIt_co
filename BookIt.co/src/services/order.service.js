/**
 * Order service — place, track, cancel orders.
 */

import api from './api';

const USE_MOCK = true;

/**
 * Place an order.
 * @param {object} orderData
 * @returns {Promise<object>}
 */
export async function placeOrder(orderData) {
  if (USE_MOCK) return null; // Handled by useOrders().place()
  return api.post('/api/orders', orderData);
}

/**
 * Get a single order.
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getOrder(id) {
  if (USE_MOCK) return null;
  return api.get(`/api/orders/${id}`);
}

/**
 * Get current user's orders.
 * @returns {Promise<object[]>}
 */
export async function getMyOrders() {
  if (USE_MOCK) return [];
  return api.get('/api/orders/mine');
}

/**
 * Cancel an order.
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function cancelOrder(id) {
  if (USE_MOCK) return;
  return api.delete(`/api/orders/${id}`);
}

/**
 * Update order status (merchant/admin only).
 * @param {string} id
 * @param {{ status: string }} patch
 * @returns {Promise<object>}
 */
export async function updateOrderStatus(id, patch) {
  if (USE_MOCK) return null;
  return api.patch(`/api/orders/${id}`, patch);
}

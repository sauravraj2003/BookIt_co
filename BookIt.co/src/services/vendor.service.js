/**
 * Vendor service — GET canteens, barbers, menus, search.
 */

import api from './api';

const USE_MOCK = true;

/**
 * Get all vendors for a campus.
 * @param {{ campus?: string, kind?: 'canteen'|'barber' }} [filters]
 * @returns {Promise<import('../lib/campus-data').Vendor[]>}
 */
export async function getVendors({ campus, kind } = {}) {
  if (USE_MOCK) {
    const { vendors } = await import('../lib/campus-data');
    return kind ? vendors.filter((v) => v.kind === kind) : vendors;
  }
  return api.get('/api/vendors', { params: { campus, kind } });
}

/**
 * Get a single vendor by ID.
 * @param {string} id
 * @returns {Promise<import('../lib/campus-data').Vendor | null>}
 */
export async function getVendorById(id) {
  if (USE_MOCK) {
    const { getVendor } = await import('../lib/campus-data');
    return getVendor(id) ?? null;
  }
  return api.get(`/api/vendors/${id}`);
}

/**
 * Get menu for a vendor.
 * @param {string} vendorId
 * @returns {Promise<import('../lib/campus-data').MenuItem[]>}
 */
export async function getVendorMenu(vendorId) {
  if (USE_MOCK) {
    const { menuByVendor } = await import('../lib/campus-data');
    return menuByVendor(vendorId);
  }
  return api.get(`/api/vendors/${vendorId}/menu`);
}

/**
 * Global search — vendors + menu items.
 * @param {string} query
 * @returns {Promise<{ vendors: any[], items: any[] }>}
 */
export async function searchVendors(query) {
  if (USE_MOCK) {
    const { globalSearch } = await import('../lib/campus-data');
    return globalSearch(query);
  }
  return api.get('/api/search', { params: { q: query } });
}

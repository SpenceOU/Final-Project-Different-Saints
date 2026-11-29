// Saves orders per user (mock backend). Every request needs a valid token and CSRF token.
import { config } from '../config/env';
import { verifyToken } from '../utils/jwt';
import { validateCsrfToken } from '../utils/csrf';

const ORDERS_KEY = 'ds-orders';

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || {};
  } catch {
    return {};
  }
}

async function requireUser(token) {
  const payload = await verifyToken(token, config.mockAuthKey);
  if (!payload) throw new Error('Your session has expired. Please log in again.');
  return payload.sub;
}

export async function placeOrder({ token, csrfToken, items, shipping, subtotal }) {
  if (!validateCsrfToken(csrfToken)) throw new Error('Your form expired. Please refresh and try again.');
  const email = await requireUser(token);
  if (!items.length) throw new Error('Your cart is empty.');

  const order = {
    id: `DS-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    items: items.map(({ title, variantTitle, quantity, price }) => ({ title, variantTitle, quantity, price })),
    shipping,
    subtotal
  };
  const all = loadAll();
  all[email] = [order, ...(all[email] || [])];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
  return order;
}

export async function getOrders(token) {
  const email = await requireUser(token);
  return loadAll()[email] || [];
}

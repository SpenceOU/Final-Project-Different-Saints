import { normalizeProduct } from '../utils/products';
import { fallbackProducts } from './fallbackProducts';
import { config } from '../config/env';

// "/shop-api" is forwarded to https://differentsaints.com
// (see vite.config.js for local development and vercel.json for production)
const STORE_URL = config.storeApiBase;
const TIMEOUT_MS = 8000;

let cachedProducts = null;
let usingSampleData = false;

// fetch() has no timeout of its own, so a slow store could leave the spinner up forever
async function fetchWithTimeout(url, ms = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Get every product from the Different Saints Shopify store
export async function getProducts() {
  if (cachedProducts) return cachedProducts;

  try {
    const response = await fetchWithTimeout(`${STORE_URL}/products.json?limit=250`);
    if (!response.ok) {
      throw new Error(`Store request failed (${response.status})`);
    }
    const data = await response.json();
    if (!data.products || data.products.length === 0) {
      throw new Error('Store returned no products');
    }
    cachedProducts = data.products.map(normalizeProduct);
    usingSampleData = false;
  } catch (error) {
    // If the store can't be reached, fall back to sample data so the site still works
    console.warn('Using sample product data:', error.message);
    cachedProducts = fallbackProducts.map(normalizeProduct);
    usingSampleData = true;
  }

  return cachedProducts;
}

// Get one product by its URL handle, e.g. "halo-zip-up"
export async function getProductByHandle(handle) {
  const products = await getProducts();
  return products.find((product) => product.handle === handle) || null;
}

// True when the live store failed and sample products are showing
export function isUsingSampleData() {
  return usingSampleData;
}

// Only used by tests so each test starts fresh
export function clearProductCache() {
  cachedProducts = null;
}

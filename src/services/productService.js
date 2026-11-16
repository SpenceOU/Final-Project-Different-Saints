import { normalizeProduct } from '../utils/products';
import { fallbackProducts } from './fallbackProducts';

// "/shop-api" is forwarded to https://differentsaints.com
// (see vite.config.js for local development and vercel.json for production)
const STORE_URL = '/shop-api';

let cachedProducts = null;

// Get every product from the Different Saints Shopify store
export async function getProducts() {
  if (cachedProducts) return cachedProducts;

  try {
    const response = await fetch(`${STORE_URL}/products.json?limit=250`);
    if (!response.ok) {
      throw new Error(`Store request failed (${response.status})`);
    }
    const data = await response.json();
    if (!data.products || data.products.length === 0) {
      throw new Error('Store returned no products');
    }
    cachedProducts = data.products.map(normalizeProduct);
  } catch (error) {
    // If the store can't be reached, fall back to sample data so the site still works
    console.warn('Using sample product data:', error.message);
    cachedProducts = fallbackProducts.map(normalizeProduct);
  }

  return cachedProducts;
}

// Get one product by its URL handle, e.g. "halo-zip-up"
export async function getProductByHandle(handle) {
  const products = await getProducts();
  return products.find((product) => product.handle === handle) || null;
}

// Only used by tests so each test starts fresh
export function clearProductCache() {
  cachedProducts = null;
}

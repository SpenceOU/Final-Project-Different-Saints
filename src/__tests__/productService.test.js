import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getProducts, getProductByHandle, clearProductCache } from '../services/productService';

const shopifyResponse = {
  products: [
    {
      id: 7,
      title: 'Live Hoodie',
      handle: 'live-hoodie',
      body_html: '<p>From Shopify</p>',
      product_type: 'Hoodies',
      images: [{ src: 'live.jpg' }],
      options: [{ name: 'Size', values: ['M'] }],
      variants: [{ id: 70, title: 'M', price: '120.00', available: true, option1: 'M' }]
    }
  ]
};

describe('productService', () => {
  beforeEach(() => {
    clearProductCache();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('loads and normalizes products from the store', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(shopifyResponse) }));
    const products = await getProducts();
    expect(fetch).toHaveBeenCalledWith('/shop-api/products.json?limit=250');
    expect(products[0]).toMatchObject({ title: 'Live Hoodie', price: 120, description: 'From Shopify' });
  });

  it('caches results so the store is only called once', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(shopifyResponse) }));
    await getProducts();
    await getProductByHandle('live-hoodie');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('falls back to sample products when the store is down', async () => {
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 503 }));
    const products = await getProducts();
    expect(products.some((p) => p.handle === 'halo-zip-up')).toBe(true);
  });

  it('returns null for a handle that does not exist', async () => {
    globalThis.fetch = vi.fn(() => Promise.reject(new Error('offline')));
    expect(await getProductByHandle('nope')).toBeNull();
  });
});

import { describe, it, expect } from 'vitest';
import { normalizeProduct, findVariant, stripHtml } from '../utils/products';
import { fallbackProducts } from '../services/fallbackProducts';

describe('product utilities', () => {
  it('strips HTML from descriptions', () => {
    expect(stripHtml('<p>Heavy <strong>fleece</strong></p>')).toBe('Heavy fleece');
  });

  it('normalizes a Shopify product', () => {
    const product = normalizeProduct(fallbackProducts[0]);
    expect(product.handle).toBe('halo-zip-up');
    expect(product.price).toBe(135);
    expect(product.options.map((o) => o.name)).toEqual(['Color', 'Size']);
  });

  it('finds the variant that matches the selected options', () => {
    const product = normalizeProduct(fallbackProducts[0]);
    const variant = findVariant(product, { Color: 'Brown', Size: 'L' });
    expect(variant.option1).toBe('Brown');
    expect(variant.option2).toBe('L');
  });
});

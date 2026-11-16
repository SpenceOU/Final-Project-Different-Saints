import { describe, it, expect, vi, afterEach } from 'vitest';
import PropTypes from 'prop-types';
import ProductCard from '../components/ProductCard';
import CartItem from '../components/CartItem';
import QuantitySelector from '../components/QuantitySelector';

// React 19 no longer checks propTypes at runtime, so these tests validate them directly
function check(Component, props) {
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  PropTypes.resetWarningCache();
  PropTypes.checkPropTypes(Component.propTypes, props, 'prop', Component.name);
  const failed = spy.mock.calls.length > 0;
  spy.mockRestore();
  return failed;
}

const product = { id: 1, handle: 'halo-zip-up', title: 'Halo Zip Up', price: 135, images: [] };

describe('prop validation', () => {
  afterEach(() => vi.restoreAllMocks());

  it('accepts a valid product', () => {
    expect(check(ProductCard, { product })).toBe(false);
  });

  it('rejects a product with a string price', () => {
    expect(check(ProductCard, { product: { ...product, price: '135' } })).toBe(true);
  });

  it('rejects a cart item with no quantity', () => {
    expect(check(CartItem, { item: { variantId: 1, title: 'Tee', price: 55 } })).toBe(true);
  });

  it('requires an onChange function for QuantitySelector', () => {
    expect(check(QuantitySelector, { quantity: 1 })).toBe(true);
    expect(check(QuantitySelector, { quantity: 1, onChange: () => {} })).toBe(false);
  });
});

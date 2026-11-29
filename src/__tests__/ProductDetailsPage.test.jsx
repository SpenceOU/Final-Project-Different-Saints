import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { CurrencyProvider } from '../contexts/CurrencyContext';
import { CartProvider } from '../contexts/CartContext';
import ProductDetailsPage from '../pages/ProductDetailsPage';
import Header from '../components/Header';
import * as productService from '../services/productService';
import { normalizeProduct } from '../utils/products';
import { fallbackProducts } from '../services/fallbackProducts';

const halo = normalizeProduct(fallbackProducts[0]);

function renderDetails(handle) {
  return render(
    <AuthProvider>
    <CurrencyProvider>
      <CartProvider>
        <MemoryRouter initialEntries={[`/shop/${handle}`]}>
          <Header />
          <Routes>
            <Route path="/shop/:handle" element={<ProductDetailsPage />} />
          </Routes>
        </MemoryRouter>
      </CartProvider>
    </CurrencyProvider>
    </AuthProvider>
  );
}

describe('ProductDetailsPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows a loading state, then the product', async () => {
    vi.spyOn(productService, 'getProductByHandle').mockResolvedValue(halo);
    renderDetails('halo-zip-up');
    expect(screen.getByText('Loading product...')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Halo Zip Up' })).toBeInTheDocument();
  });

  it('lets the shopper pick options and add to cart', async () => {
    const user = userEvent.setup();
    vi.spyOn(productService, 'getProductByHandle').mockResolvedValue(halo);
    renderDetails('halo-zip-up');

    await screen.findByRole('heading', { name: 'Halo Zip Up' });
    await user.click(screen.getByRole('button', { name: 'Brown' }));
    await user.click(screen.getByRole('button', { name: 'L' }));
    expect(screen.getByRole('button', { name: 'Brown' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await user.click(screen.getByRole('button', { name: 'Add to Cart' }));

    expect(screen.getByText(/Added to cart/)).toBeInTheDocument();
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('2');
    const saved = JSON.parse(sessionStorage.getItem('ds-cart'));
    expect(saved[0].variantTitle).toBe('Brown / L');
  });

  it('shows an error when the product does not exist', async () => {
    vi.spyOn(productService, 'getProductByHandle').mockResolvedValue(null);
    renderDetails('not-real');
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not find that product.');
  });
});

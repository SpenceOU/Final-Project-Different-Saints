import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShopPage from '../pages/ShopPage';
import * as productService from '../services/productService';
import { normalizeProduct } from '../utils/products';
import { fallbackProducts } from '../services/fallbackProducts';
import { renderWithProviders } from './testUtils';

const products = fallbackProducts.map(normalizeProduct);

describe('ShopPage', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('loads and shows products from the API', async () => {
    vi.spyOn(productService, 'getProducts').mockResolvedValue(products);
    renderWithProviders(<ShopPage />);
    expect(screen.getByText('Loading products...')).toBeInTheDocument();
    expect(await screen.findByText('Halo Zip Up')).toBeInTheDocument();
    expect(screen.getByText('Proof Trucker Hat')).toBeInTheDocument();
  });

  it('filters products with the search box', async () => {
    const user = userEvent.setup();
    vi.spyOn(productService, 'getProducts').mockResolvedValue(products);
    renderWithProviders(<ShopPage />);
    await screen.findByText('Halo Zip Up');
    await user.type(screen.getByLabelText('Search products'), 'tee');
    expect(screen.getByText('Saints Heavyweight Tee')).toBeInTheDocument();
    expect(screen.queryByText('Halo Zip Up')).not.toBeInTheDocument();
  });

  it('shows an error with a retry button when loading fails', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(productService, 'getProducts')
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(products);
    renderWithProviders(<ShopPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Halo Zip Up')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

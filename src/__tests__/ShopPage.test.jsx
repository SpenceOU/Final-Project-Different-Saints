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

describe('ShopPage URL filters', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('reads the category from the URL', async () => {
    vi.spyOn(productService, 'getProducts').mockResolvedValue(products);
    renderWithProviders(<ShopPage />, { route: '/shop?category=Accessories' });
    expect(await screen.findByText('Proof Trucker Hat')).toBeInTheDocument();
    expect(screen.queryByText('Halo Zip Up')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Filter by category')).toHaveValue('Accessories');
  });

  it('shows a message when nothing matches', async () => {
    vi.spyOn(productService, 'getProducts').mockResolvedValue(products);
    renderWithProviders(<ShopPage />, { route: '/shop?q=zzzz' });
    expect(await screen.findByText('No products match your search.')).toBeInTheDocument();
  });
});

describe('ShopPage sample data notice', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('tells the shopper when sample products are showing', async () => {
    vi.spyOn(productService, 'getProducts').mockResolvedValue(products);
    vi.spyOn(productService, 'isUsingSampleData').mockReturnValue(true);
    renderWithProviders(<ShopPage />);
    expect(await screen.findByText(/sample products are showing/)).toBeInTheDocument();
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';
import * as productService from '../services/productService';

describe('App routing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(productService, 'getProducts').mockResolvedValue([]);
  });

  it('shows the 404 page for unknown URLs', () => {
    window.history.pushState({}, '', '/this-page-is-fake');
    render(<App />);
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  });

  it('shows the empty cart on /cart', () => {
    window.history.pushState({}, '', '/cart');
    render(<App />);
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});

describe('ScrollToTop', () => {
  it('scrolls to the top when the app loads a route', () => {
    window.scrollTo.mockClear();
    vi.spyOn(productService, 'getProducts').mockResolvedValue([]);
    window.history.pushState({}, '', '/cart');
    render(<App />);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});

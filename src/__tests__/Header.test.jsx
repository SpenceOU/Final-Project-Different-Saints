import { describe, it, expect, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Header from '../components/Header';
import { renderWithProviders } from './testUtils';

describe('Header', () => {
  beforeEach(() => sessionStorage.clear());

  it('renders the logo and navigation links', () => {
    renderWithProviders(<Header />);
    expect(screen.getByText('Different Saints')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop' })).toHaveAttribute('href', '/shop');
    expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/cart');
  });

  it('shows the cart count from context', () => {
    sessionStorage.setItem(
      'ds-cart',
      JSON.stringify([{ variantId: 1, title: 'Tee', price: 55, quantity: 3 }])
    );
    renderWithProviders(<Header />);
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('3');
  });

  it('toggles the mobile menu', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
  });
});

import { describe, it, expect, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CartPage from '../pages/CartPage';
import { renderWithProviders } from './testUtils';

const items = [
  { variantId: 1, handle: 'halo-zip-up', title: 'Halo Zip Up', variantTitle: 'Black / M', price: 135, image: '', quantity: 1 },
  { variantId: 2, handle: 'tee', title: 'Saints Tee', variantTitle: 'L', price: 55, image: '', quantity: 2 }
];

describe('CartPage', () => {
  beforeEach(() => sessionStorage.setItem('ds-cart', JSON.stringify(items)));

  it('lists items and the subtotal', () => {
    renderWithProviders(<CartPage />);
    expect(screen.getByText('Halo Zip Up')).toBeInTheDocument();
    expect(screen.getByText('Saints Tee')).toBeInTheDocument();
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$245.00');
  });

  it('updates the subtotal when quantity changes', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CartPage />);
    const halo = screen.getByRole('group', { name: 'Quantity for Halo Zip Up' });
    await user.click(halo.querySelector('[aria-label="Increase quantity"]'));
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$380.00');
  });

  it('removes an item when quantity drops below 1', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CartPage />);
    const halo = screen.getByRole('group', { name: 'Quantity for Halo Zip Up' });
    await user.click(halo.querySelector('[aria-label="Decrease quantity"]'));
    expect(screen.queryByText('Halo Zip Up')).not.toBeInTheDocument();
  });

  it('shows the empty state after clearing the cart', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CartPage />);
    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});

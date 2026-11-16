import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '../contexts/CartContext';

const product = { handle: 'halo-zip-up', title: 'Halo Zip Up', images: ['halo.jpg'] };
const variant = { id: 1000, title: 'Black / S', price: 135 };

// Small test component that uses the cart context
function CartTester() {
  const { items, itemCount, subtotal, addToCart, updateQuantity, removeFromCart } = useCart();
  return (
    <div>
      <p data-testid="count">{itemCount}</p>
      <p data-testid="subtotal">{subtotal}</p>
      <p data-testid="lines">{items.length}</p>
      <button onClick={() => addToCart(product, variant, 1)}>add</button>
      <button onClick={() => updateQuantity(variant.id, 5)}>set5</button>
      <button onClick={() => removeFromCart(variant.id)}>remove</button>
    </div>
  );
}

describe('CartContext', () => {
  beforeEach(() => sessionStorage.clear());

  const setup = () =>
    render(
      <CartProvider>
        <CartTester />
      </CartProvider>
    );

  it('starts empty', () => {
    setup();
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('adds items and combines the same variant', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByText('add'));
    await user.click(screen.getByText('add'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('lines')).toHaveTextContent('1');
    expect(screen.getByTestId('subtotal')).toHaveTextContent('270');
  });

  it('updates quantity and removes items', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByText('add'));
    await user.click(screen.getByText('set5'));
    expect(screen.getByTestId('count')).toHaveTextContent('5');
    await user.click(screen.getByText('remove'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('saves the cart to sessionStorage', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByText('add'));
    const saved = JSON.parse(sessionStorage.getItem('ds-cart'));
    expect(saved[0].title).toBe('Halo Zip Up');
  });
});

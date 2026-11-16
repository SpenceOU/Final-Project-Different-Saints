import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CurrencyProvider } from '../contexts/CurrencyContext';
import { CartProvider } from '../contexts/CartContext';

// Renders a component inside the same providers the real app uses
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <CurrencyProvider>
      <CartProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </CartProvider>
    </CurrencyProvider>
  );
}

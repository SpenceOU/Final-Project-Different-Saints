import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { CurrencyProvider } from '../contexts/CurrencyContext';
import { CartProvider } from '../contexts/CartContext';

// Renders a component inside the same providers the real app uses
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <AuthProvider>
      <CurrencyProvider>
        <CartProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </CartProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}

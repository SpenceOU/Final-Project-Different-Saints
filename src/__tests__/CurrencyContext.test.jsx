import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CurrencyProvider, useCurrency } from '../contexts/CurrencyContext';
import CurrencySelector from '../components/CurrencySelector';

function Price() {
  const { formatPrice, ratesError } = useCurrency();
  return (
    <>
      <p data-testid="price">{formatPrice(100)}</p>
      {ratesError && <p data-testid="rates-error">{ratesError}</p>}
    </>
  );
}

const setup = () =>
  render(
    <CurrencyProvider>
      <CurrencySelector />
      <Price />
    </CurrencyProvider>
  );

describe('CurrencyContext', () => {
  it('shows USD by default', () => {
    setup();
    expect(screen.getByTestId('price')).toHaveTextContent('$100.00');
  });

  it('converts prices when the shopper picks another currency', async () => {
    const user = userEvent.setup();
    setup();
    // setupTests mocks the API with GBP = 0.8
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    await user.selectOptions(screen.getByRole('combobox'), 'GBP');
    await waitFor(() => expect(screen.getByTestId('price')).toHaveTextContent('£80.00'));
  });

  it('falls back to USD with a message when rates fail to load', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    globalThis.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 500 }));
    const user = userEvent.setup();
    setup();
    expect(await screen.findByTestId('rates-error')).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox'), 'EUR');
    expect(screen.getByTestId('price')).toHaveTextContent('$100.00');
  });
});

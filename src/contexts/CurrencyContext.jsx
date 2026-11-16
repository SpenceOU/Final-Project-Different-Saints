import { createContext, useContext, useState, useEffect } from 'react';
import { getExchangeRates } from '../services/currencyService';

const CurrencyContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const SUPPORTED_CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP'];

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState('USD');
  const [rates, setRates] = useState({ USD: 1 });
  const [ratesError, setRatesError] = useState(null);

  // Load exchange rates once when the app starts
  useEffect(() => {
    getExchangeRates('USD')
      .then(setRates)
      .catch((error) => {
        console.warn(error.message);
        setRatesError('Live exchange rates are unavailable, so prices are shown in USD.');
      });
  }, []);

  // Turn a USD price into a formatted string in the selected currency
  const formatPrice = (usdAmount) => {
    const rate = rates[currency];
    const activeCurrency = rate ? currency : 'USD';
    const amount = usdAmount * (rate || 1);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: activeCurrency
    }).format(amount);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates, ratesError, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
}

import { useCurrency, SUPPORTED_CURRENCIES } from '../contexts/CurrencyContext';

function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <label className="currency-select">
      <span className="visually-hidden">Currency</span>
      <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
        {SUPPORTED_CURRENCIES.map((code) => (
          <option key={code} value={code}>{code}</option>
        ))}
      </select>
    </label>
  );
}

export default CurrencySelector;

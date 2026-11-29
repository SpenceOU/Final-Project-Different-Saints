// Frankfurter API - free exchange rates, no API key needed
import { config } from '../config/env';

const BASE_URL = config.currencyApiUrl;

export async function getExchangeRates(base = 'USD') {
  const response = await fetch(`${BASE_URL}/latest?from=${base}&to=CAD,EUR,GBP`);
  if (!response.ok) {
    throw new Error(`Could not load exchange rates (${response.status})`);
  }
  const data = await response.json();
  return { [base]: 1, ...data.rates };
}

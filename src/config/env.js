// All configuration comes from environment variables (set in .env locally and in
// Vercel → Settings → Environment Variables in production). Every value has a safe default
// so the app still runs if a variable is missing.
//
// IMPORTANT: Vite puts every VITE_ variable into the browser bundle, so anyone can read them.
// Never put a real secret (database password, private API key) in a VITE_ variable.

const env = import.meta.env;

export const config = {
  appName: env.VITE_APP_NAME || 'Different Saints',
  storeApiBase: env.VITE_STORE_API_BASE || '/shop-api',
  currencyApiUrl: env.VITE_CURRENCY_API_URL || 'https://api.frankfurter.app',
  // How long a login lasts before the user has to sign in again
  sessionMinutes: Number(env.VITE_SESSION_MINUTES) || 30,
  // Signing key for the demo auth server. In a real app this lives ONLY on the backend.
  mockAuthKey: env.VITE_MOCK_AUTH_KEY || 'dev-only-mock-auth-key',
  isProduction: env.PROD
};

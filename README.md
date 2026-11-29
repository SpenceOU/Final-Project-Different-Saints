# Different Saints Storefront

A React single-page storefront for **Different Saints**, my streetwear brand. Shoppers browse the drop, filter products, pick a color and size, add items to a cart, switch currencies, create an account, check out, and see their order history.

**Live site:** https://final-project-different-saints.vercel.app/
**GitHub:** https://github.com/SpenceOU/Final-Project-Different-Saints
**Author:** Spencer Utomi, Villa Maria College (RIZE)

## Problem Statement

Small clothing brands usually sell through a hosted store template that all looks the same and is hard to customize. I wanted a storefront I fully control that still pulls live product data from my Shopify store, so adding a product in Shopify updates the site automatically. The final version adds what a real store needs: customer accounts, protected checkout and order history, and frontend security against common attacks.

## Technology Stack

| Area | Tools |
| --- | --- |
| UI | React 19, plain CSS (mobile-first) |
| Build | Vite 7 |
| Routing | React Router 7 |
| State | React Context (Auth, Cart, Currency) + `useState` |
| Prop validation | prop-types |
| Security | Web Crypto API (HMAC-SHA256 JWTs, PBKDF2 password hashing, random CSRF tokens) |
| Testing | Vitest, React Testing Library, user-event, jsdom, @vitest/coverage-v8 |
| Linting | ESLint 9 (react-hooks, react-refresh) |
| Hosting | Vercel |

Runtime dependencies are only `react`, `react-dom`, `react-router-dom`, and `prop-types`.

## Setup

```bash
git clone https://github.com/SpenceOU/Final-Project-Different-Saints.git
cd Final-Project-Different-Saints
npm install
cp .env.example .env     # optional: every value has a safe default
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run coverage` | Run tests with a coverage report |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | Check the code with ESLint |

## Routes

| Route | Access | What it does |
| --- | --- | --- |
| `/` | Public | Looping hero video, featured products, brand message |
| `/shop` | Public | All products with search and category filter. Filters live in the URL (`/shop?category=Hoodies&q=halo`) so they can be bookmarked and shared |
| `/shop/:handle` | Public | Product details: images, color/size picker, quantity, add to cart |
| `/cart` | Public | Change quantities, remove items, subtotal, go to checkout |
| `/login` | Guests | Log in. Sends you back to the page you were trying to reach |
| `/register` | Guests | Create an account |
| `/account` | **Protected** | Profile, order history, log out |
| `/checkout` | **Protected** | Shipping form and order summary. Places the order |
| `*` | Public | 404 page |

## Features

- **Components:** Header, Footer, Layout (`children`), Hero, ProductCard, ProductGrid, CartItem, QuantitySelector, CurrencySelector, LoadingSpinner, ErrorMessage, ScrollToTop, ProtectedRoute, FormField, CsrfField
- **Prop validation:** every reusable component declares `propTypes`, with shared shapes in `src/utils/propShapes.js`. React 19 no longer checks propTypes at runtime, so `propTypes.test.js` validates them directly.
- **Local state:** mobile menu, form fields and errors, selected color/size, quantity, active image
- **Global state (Context):**
  - `AuthContext`: user, token, login, register, logout, session restore, auto-logout on expiry
  - `CartContext`: items, count, subtotal (saved in `sessionStorage`)
  - `CurrencyContext`: selected currency, exchange rates, `formatPrice()`
- **Responsive:** breakpoints at 640px and 1024px. 2 → 3 → 4 column product grid, hamburger menu on phones, forms stack on mobile.

## Authentication

There is no separate backend in this project, so `src/services/authService.js` acts as a **mock server**. It does the same steps a real API would, and the rest of the app talks to it the same way it would talk to a real one.

**Register** (`/register`)
1. The form validates name, email, password strength (8+ characters, a letter and a number), and matching confirmation.
2. The "server" checks the CSRF token, sanitizes the input, validates again, and rejects duplicate emails.
3. The password is **never stored**. It is hashed with PBKDF2-SHA256 (100,000 iterations) and a random salt.
4. A signed JWT is returned and the user is logged in.

**Login** (`/login`)
- Wrong email and wrong password give the **same** message, so attackers can't find out which emails have accounts.
- After login, users go back to the page they came from (for example `/checkout`). Only internal paths are allowed, which blocks open-redirect attacks.

**The token (JWT)**
- Format: `header.payload.signature`, signed with HMAC-SHA256 (`src/utils/jwt.js`)
- Payload: `sub` (email), `name`, `iat`, `exp`
- Lifetime: `VITE_SESSION_MINUTES` (default 30)
- On every page load the saved token is **verified**: a token that is expired, edited, or signed with a different key is thrown away.
- When the token expires the user is **logged out automatically** with a "session expired" message.

**Logout**
- Clears the token from memory and `sessionStorage`, rotates the CSRF token, and sends the user to `/login`.

**Protected routes**
- `ProtectedRoute` wraps `/account` and `/checkout`. Guests are redirected to `/login` with the original page saved in router state.
- While a saved session is being verified it shows "Checking your session..." instead of bouncing the user.

## Security

| Threat | What the app does | Where |
| --- | --- | --- |
| **XSS** | React escapes all rendered text, and the app never uses `dangerouslySetInnerHTML`. User input is also sanitized before saving (strips tags, `<` `>`, `javascript:`, `on…=` handlers, control characters) and length-limited. A test plants a malicious name in storage and confirms it renders as plain text. | `utils/sanitize.js` |
| **XSS (second layer)** | A Content-Security-Policy header only allows scripts from this site, so injected scripts can't run even if one got through. | `vercel.json` |
| **CSRF** | Synchronizer-token pattern: each tab gets a random 256-bit token in `sessionStorage`, every form sends it in a hidden field, and the mock server rejects requests without a matching token. The token rotates on login and logout. | `utils/csrf.js`, `components/CsrfField.jsx` |
| **Token theft** | The JWT is kept in memory and `sessionStorage` (cleared when the tab closes, not shared across tabs), **never** in `localStorage`. | `contexts/AuthContext.jsx` |
| **Token tampering** | Signatures are checked on every restore; edited tokens are rejected. | `utils/jwt.js` |
| **Password leaks** | Salted PBKDF2 hashes only. | `services/authService.js` |
| **Open redirect** | `safeRedirectPath()` only allows paths that start with a single `/`. | `utils/sanitize.js` |
| **Clickjacking, sniffing** | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS. | `vercel.json` |

**Honest limits:** because this is a frontend-only project, the signing key and user list live in the browser. That is fine for a demo, but it is not real security. In production the auth service would be a backend API that keeps the signing secret on the server and sends the JWT in an `httpOnly`, `Secure`, `SameSite=Strict` cookie that JavaScript can't read at all. The rest of the app would not need to change, because everything goes through `authService.js` and `AuthContext`.

## APIs

### 1. Shopify Storefront JSON (Different Saints)
- **Endpoint:** `https://differentsaints.com/products.json`, called through `/shop-api` (Vite proxy locally, Vercel rewrite in production) to avoid CORS
- **Auth:** none (public)
- **Used for:** titles, descriptions, images, prices, options, variants
- **Handling:** 8-second timeout, results cached in memory, and automatic fallback to sample products if the store is down, slow, returns bad JSON, or returns no products. The Shop page tells the shopper when sample products are showing.

### 2. Frankfurter (currency rates)
- **Endpoint:** `https://api.frankfurter.app/latest?from=USD&to=CAD,EUR,GBP`
- **Auth:** none
- **Handling:** if it fails, prices stay in USD and the cart shows a note.

## Environment Variables

Set these in `.env` locally (copy `.env.example`) and in **Vercel → Project → Settings → Environment Variables** for production. `.env` is git-ignored.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_APP_NAME` | `Different Saints` | Display name |
| `VITE_STORE_API_BASE` | `/shop-api` | Path to the Shopify proxy |
| `VITE_CURRENCY_API_URL` | `https://api.frankfurter.app` | Exchange-rate API |
| `VITE_SESSION_MINUTES` | `30` | How long a login lasts |
| `VITE_MOCK_AUTH_KEY` | dev-only value | Signs tokens for the mock auth server |

All configuration is read in one place, `src/config/env.js`. Vite puts every `VITE_` variable into the browser bundle, so none of these is treated as a real secret.

## Testing

```bash
npm run test:run     # 95 tests
npm run coverage     # coverage report (also saved as HTML in coverage/)
```

**Coverage:** 98.7% of statements and lines, 91.4% of branches, 95.4% of functions.

| Test file | What it covers |
| --- | --- |
| `authFlows.test.jsx` | Full-app flows: guest redirected from protected pages, login validation, wrong password, redirect back after login, CSRF field present, register with validation, duplicate email, logged-in user skips login, logout clears token, malicious name rendered as text, checkout validation, placing an order, empty-cart redirect |
| `AuthContext.test.jsx` | Login/logout, token in `sessionStorage` not `localStorage`, restoring a session, rejecting expired and tampered tokens, auto-logout on expiry |
| `authService.test.js` | Register, hashed passwords, duplicate emails, same error for wrong password/unknown email, CSRF rejection, server-side sanitizing and validation, token lookup |
| `jwt.test.js` | Creating, verifying, tampered payloads, wrong keys, expiry, garbage input |
| `security.test.js` | XSS sanitizing, HTML escaping, safe redirects, CSRF tokens, validation rules |
| `productService.test.js` | Loading and normalizing, caching, store down, broken JSON, empty list, timeout, live vs. sample flag |
| `CurrencyContext.test.jsx` | USD default, converting to GBP, fallback when rates fail |
| `ShopPage.test.jsx` | Loading, search, error + retry, URL filters, no results, sample-data notice |
| `ProductDetailsPage.test.jsx` | Loading, picking options, add to cart, not-found |
| `CartContext.test.jsx` / `CartPage.test.jsx` | Add, combine, update, remove, clear, subtotal |
| `Header`, `Hero`, `ProductCard`, `propTypes`, `products`, `App` tests | Rendering, props, routing, 404, scroll-to-top |

API calls are mocked in every test, and storage is cleared before each one.

## Deployment

Deployed on Vercel from the `main` branch; every push redeploys.

1. Import the GitHub repo in Vercel. Framework preset: **Vite** (build `npm run build`, output `dist`).
2. Add the environment variables above under **Settings → Environment Variables** (Production and Preview). Use a long random value for `VITE_MOCK_AUTH_KEY`.
3. Redeploy after changing variables, because Vite reads them at build time.
4. `vercel.json` handles:
   - the `/shop-api` rewrite to the Shopify store
   - the SPA rewrite so refreshing `/account` or `/shop` works
   - security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy)
   - long-term caching for hashed files in `/assets`

## Screenshots

| Home with video | Shop filtered to Hoodies (mobile) |
| --- | --- |
| ![Home](screenshots/home-desktop.png) | ![Shop mobile](screenshots/shop-mobile.png) |

| Register | Login validation |
| --- | --- |
| ![Register](screenshots/register.png) | ![Login errors](screenshots/login-validation.png) |

| Checkout (protected) | Account with order history (protected) |
| --- | --- |
| ![Checkout](screenshots/checkout.png) | ![Account](screenshots/account.png) |

| Product details | Login (mobile) |
| --- | --- |
| ![Product](screenshots/product-desktop.png) | ![Login mobile](screenshots/login-mobile.png) |

## Changes Since the MVP

- Added registration, login, logout, JWT sessions with expiry, and protected `/account` and `/checkout` routes
- Replaced the "Checkout (Coming Soon)" button with a working protected checkout and order history
- Added XSS sanitizing, CSRF tokens, security headers, and safe redirects
- Moved all configuration into environment variables with `.env.example`
- Added an 8-second API timeout and a notice when sample products are showing
- Grew the test suite from 42 to 95 tests with a coverage report
- Added visible keyboard focus outlines and accessible form errors (`aria-invalid`, `aria-describedby`)

## Known Issues

- Accounts and orders are stored in this browser only (mock backend), so they don't carry over to other devices.
- No real payment step. Orders are recorded but nothing is charged.
- If the Shopify store blocks the proxy request, sample products show instead of live ones.
- Currency rates load once per visit.
- The 3 non-hoodie sample products use placeholder images.

## Future Enhancements

- Real backend (Node/Express) with httpOnly cookie sessions and a database
- Shopify checkout integration for real payments
- Password reset and email verification
- Wishlist saved to the account
- Admin role for managing featured products
- End-to-end tests with Playwright

## Credits

- Product data: Different Saints Shopify store
- Exchange rates: [Frankfurter](https://www.frankfurter.app/)
- Some code and CSS were written with help from Claude (Anthropic). I reviewed and tested it.

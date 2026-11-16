# Different Saints Storefront (Final Project MVP)

A React single-page storefront for **Different Saints**, my clothing brand. Shoppers can browse the drop, filter products, pick a color and size, add items to a cart, and see prices in USD, CAD, EUR, or GBP.

**Live site:** https://final-project-different-saints.vercel.app/
**Author:** Spencer Utomi, Villa Maria College (RIZE)

## Purpose

I wanted to build something I could actually use after this class. The site pulls real product data from the Different Saints Shopify store, so when I add a product in Shopify it shows up here automatically.

## Technologies

- React 19 + Vite 7
- React Router v7
- React Context API (cart + currency)
- Vitest + React Testing Library
- Plain CSS, mobile-first
- Vercel for hosting

## Setup

```bash
git clone https://github.com/SpenceOU/Final-Project-Different-Saints.git
cd Final-Project-Different-Saints
npm install
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests |
| `npm run build` | Make a production build |
| `npm run lint` | Check the code with ESLint |

No API keys or `.env` file are needed. Both APIs are public.

## Routes

| Route | Page | What it does |
| --- | --- | --- |
| `/` | Home | Looping hero video, featured products, brand message |
| `/shop` | Shop | All products with search and category filter. Filters are saved in the URL, e.g. `/shop?category=Hoodies&q=halo`, so they can be bookmarked and shared |
| `/shop/:handle` | Product Details | Images, color/size picker, quantity, add to cart |
| `/cart` | Cart | Change quantities, remove items, subtotal |
| `*` | 404 | Shown for any URL that doesn't exist |

## Features

- **Components:** Header, Footer, Layout (uses `children`), Hero, ProductCard, ProductGrid, CartItem, QuantitySelector, CurrencySelector, LoadingSpinner, ErrorMessage, ScrollToTop
- **Prop validation:** components declare `propTypes`, with shared shapes in `src/utils/propShapes.js`. React 19 no longer checks propTypes at runtime, so `propTypes.test.js` validates them directly.
- **Routing extras:** dynamic route (`/shop/:handle`), URL query params for filters (`useSearchParams`), active nav links (`NavLink`), scroll-to-top on page change, and a 404 catch-all
- **Local state (`useState`):** mobile menu toggle, search text, category filter, selected color/size, quantity, active image
- **Global state (Context):**
  - `CartContext`: cart items, item count, subtotal, add/update/remove. Saved in `sessionStorage` so it survives a page refresh.
  - `CurrencyContext`: selected currency, exchange rates, `formatPrice()`
- **Loading and error states:** spinners while data loads; error message with a Try Again button
- **API caching:** products are fetched once and cached, so moving between pages doesn't re-download them
- **Hero video:** muted, looping MP4 with a poster image while it loads (plays inline on iPhones)
- **Responsive:** mobile-first CSS with breakpoints at 640px (tablet) and 1024px (desktop). 2 → 3 → 4 column product grid and a hamburger menu on small screens.

## APIs

### 1. Shopify Storefront JSON (Different Saints)
- **Endpoint:** `https://differentsaints.com/products.json`
- **Auth:** none (public)
- **Used for:** product titles, descriptions, images, prices, options (color/size), and variants
- **CORS:** the browser can't call the store directly, so requests go to `/shop-api/...`
  - In development, `vite.config.js` proxies `/shop-api` to the store
  - On Vercel, `vercel.json` rewrites `/shop-api` to the store
- **Fallback:** if the store can't be reached, the app shows sample products (`src/services/fallbackProducts.js`) so the site never breaks

### 2. Frankfurter (currency rates)
- **Endpoint:** `https://api.frankfurter.app/latest?from=USD&to=CAD,EUR,GBP`
- **Auth:** none
- **Used for:** converting prices into the currency picked in the header
- **Fallback:** if it fails, prices stay in USD and the cart shows a note

## Testing

```bash
npm test
```

42 tests in `src/__tests__`:
- `products.test.js`: HTML stripping, product normalizing, variant matching
- `productService.test.js`: loads and normalizes store data, caching, fallback when the store is down, missing handle
- `CartContext.test.jsx`: add, combine, update, remove, sessionStorage
- `CurrencyContext.test.jsx`: USD default, converting to GBP, fallback to USD when rates fail
- `propTypes.test.js`: valid and invalid props for ProductCard, CartItem, QuantitySelector
- `Hero.test.jsx`: title, button link, background image, looping muted video
- `ProductCard.test.jsx`: renders title/price/image, link, Sold Out tag
- `Header.test.jsx`: nav links, cart badge from context, mobile menu toggle
- `ShopPage.test.jsx`: loading → products, search filter, error + retry, category from URL, no-results message
- `ProductDetailsPage.test.jsx`: loading, picking options, add to cart updates header, not-found error
- `CartPage.test.jsx`: subtotal, quantity changes, removing at 0, clear cart
- `App.test.jsx`: 404 route, empty cart route, scroll to top

API calls are mocked in tests so they never hit the real services.

## Deployment

Deployed on Vercel from the `main` branch. Every push redeploys automatically.

1. Import the GitHub repo in Vercel
2. Framework preset: **Vite** (build: `npm run build`, output: `dist`)
3. No environment variables needed
4. `vercel.json` handles the store proxy and makes refreshes on routes like `/shop` work

## Screenshots

| Home with video (desktop) | Shop filtered to Hoodies (mobile) |
| --- | --- |
| ![Home](screenshots/home-desktop.png) | ![Shop mobile](screenshots/shop-mobile.png) |

| Product details | Cart |
| --- | --- |
| ![Product](screenshots/product-desktop.png) | ![Cart](screenshots/cart-desktop.png) |

| Mobile menu | 404 |
| --- | --- |
| ![Mobile menu](screenshots/home-mobile.png) | ![404](screenshots/not-found.png) |

_Screenshots were taken with the sample product data._

## Known Issues

- Checkout is a placeholder button. Real checkout isn't part of the MVP.
- If the Shopify store blocks the proxy request, the site shows sample products instead of live ones.
- Currency rates load once when the page opens and aren't refreshed.
- The 3 non-hoodie sample products still use placeholder images.

## Future Plans (Final Submission)

- Login with guest, customer, and admin roles plus protected `/account` and `/admin` routes
- Wishlist saved per user
- Real photos for every product
- Checkout that sends the cart to Shopify
- More tests (end-to-end checkout flow, accessibility checks)
- Better accessibility and performance checks

## Credits

- Product data: Different Saints Shopify store
- Exchange rates: [Frankfurter](https://www.frankfurter.app/)
- Some code and CSS were written with help from Claude (Anthropic). I reviewed and tested it.

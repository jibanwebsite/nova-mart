# NovaMart — Offline-ready eCommerce Demo (HTML + Tailwind CDN + Vanilla JS)

This project is a complete, multi-page eCommerce site that runs from **static files** (open `index.html` via `file://`).

## Run locally
1. Unzip the project.
2. Open `index.html` in your browser (double-click it).
3. Navigate using the header links.

### Notes about `file://` + data loading
- The app attempts to `fetch()` JSON from `/data/*.json`.
- Some browsers block `fetch()` from `file://`. If that happens, the app automatically falls back to **embedded JSON** from `js/data-embedded.js`.

### Notes about Tailwind
- Each page loads Tailwind via CDN (`https://cdn.tailwindcss.com`).
- If you are fully offline, the site still works functionally, but styling may not load unless your browser has cached the CDN asset.

## Test accounts
- **User:** `user@demo.com` / `User123`
- **Admin:** `admin@demo.com` / `Admin123`

## Features

### Core shopping
- Product listing with:
  - Search
  - Filters (category, price range, rating, availability)
  - Sorting
  - Pagination + optional infinite “Load more”
- Product detail:
  - Image gallery
  - Variants (color/size where applicable)
  - Stock display
  - Reviews
  - Related products
- Cart:
  - Add/remove/update quantity
  - Save for later
  - Coupon codes (percent/fixed/expiry)
  - Shipping & tax estimates
- Checkout:
  - Address form
  - Shipping method selection
  - Mock card payment
  - Order confirmation + receipt

### User & account (local mock)
- Sign up / login (localStorage)
- Mock password reset (generates a local code)
- Profile editing
- Order history + order detail view
- Wishlist

### Admin dashboard (local mock)
- Role-based admin login
- Products CRUD (stored locally)
- Export/import products JSON
- Manage orders (status updates)
- Basic analytics:
  - Revenue (non-cancelled orders)
  - Top products
  - Low stock alerts

### UX / Polish
- Dark mode toggle (persisted)
- Multi-currency display (mock exchange rates)
- Localization toggle (English + Spanish)
- Sticky header, breadcrumbs, back-to-top button
- Responsive + keyboard-accessible UI (ARIA, focus rings)
- Skeleton loaders, empty states, toasts, modals, drawers

## Project structure

```
/index.html
/pages/           # all other pages
/assets/          # svg placeholders & icons
/js/              # core modules + page scripts
/js/pages/        # page-specific code
/data/            # seed JSON files
```

## Resetting the demo
Use the **“Reset demo data”** button in the footer to clear localStorage and restore a clean state.

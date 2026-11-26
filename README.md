# Bukka

Bukka is a responsive Nigerian food-ordering frontend built with React. It lets customers browse meals, filter and search the menu, manage a cart and wishlist, complete a local demo checkout, make reservations, and manage account information in the browser.

The project is a frontend-only portfolio application. It uses local menu data and browser storage to demonstrate customer-facing flows; it does not currently connect to a backend, payment provider, authentication service, or live reservation system.

## Goals

- Present Nigerian meals through a clear, responsive browsing experience.
- Demonstrate reusable React components, shared layouts, and client-side routing.
- Model realistic cart, checkout, order, reservation, and account flows without a backend.
- Keep state recovery, validation, and local persistence explicit and testable.
- Provide a maintainable foundation for a future production API and authenticated experience.

## Features

- Responsive desktop, tablet, and mobile navigation with search, account, cart, and mobile menu controls.
- Menu catalog with meal details, text search, category filters, price filters, featured filtering, availability-day filtering, and pagination.
- Cart quantity controls, unavailable-item handling, cart totals, and wishlist management.
- Checkout form validation, saved-address prefill, and catalog-based order validation and recalculation.
- Local order confirmation, order history, and order detail views with historical order snapshots.
- Multi-step table reservation flow with validation, confirmation, booking history, and cancellation.
- Profile, address, wishlist, booking, order, and settings pages under the account area.
- FAQ, contact, policy, terms, and not-found pages.
- Dialog focus management including initial focus, keyboard tab trapping, Escape-to-close, and focus restoration.
- Lazy-loaded route pages with a loading state and route-level error recovery.
- Reusable currency, order-formatting, persistence, validation, and data-integrity utilities.

## Screenshots

The following screenshots were captured from the running application with Playwright and Chromium. Desktop captures use a 1440x900 viewport; mobile captures use a 390x844 viewport.

### Homepage

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/home-desktop.png" alt="Bukka homepage at 1440 by 900 pixels" width="640" /> | <img src="docs/screenshots/home-mobile.png" alt="Bukka homepage at 390 by 844 pixels" width="220" /> |

### Menu discovery

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshots/menu-desktop.png" alt="Bukka menu with filters and meal cards at 1440 by 900 pixels" width="640" /> | <img src="docs/screenshots/menu-mobile.png" alt="Bukka menu with stacked meal cards at 390 by 844 pixels" width="220" /> |

### Meal details and cart

| Meal details | Cart with demo item |
| --- | --- |
| <img src="docs/screenshots/meal-details-desktop.png" alt="Bukka meal details page at 1440 by 900 pixels" width="640" /> | <img src="docs/screenshots/cart-desktop.png" alt="Bukka cart with one demo meal at 1440 by 900 pixels" width="640" /> |

## Technology stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface |
| React Router 7 | Client-side routing and navigation |
| Vite 8 | Development server and production builds |
| Tailwind CSS 4 | Utility-first responsive styling |
| Lucide React | Interface icons |
| Simple Icons | Social icon data |
| ESLint 10 | Static analysis and code quality checks |
| Playwright | Chromium end-to-end browser testing |
| Node.js test runner | Focused utility tests |

## Getting started

### Prerequisites

- Node.js compatible with the installed Vite version.
- npm.
- Chromium installed by Playwright for end-to-end tests. The application itself does not require Playwright to run.

### Install

From the repository root:

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Vite prints the local URL in the terminal. The Playwright configuration uses `http://127.0.0.1:5173` when it starts the server for E2E tests.

### Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run lint` | Run ESLint across the project. |
| `npm run test:unit` | Run the Node-based unit tests in `tests/unit`. |
| `npm run test:e2e` | Run the Playwright Chromium suite in `tests/e2e`. |

## Application routes

### Customer-facing routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage with hero content and featured meals. |
| `/menu` | Searchable and filterable meal catalog. |
| `/menu/:id` | Meal details for a selected menu item. |
| `/featured` | Featured meals. |
| `/chefs-specials` | Chef's Specials listing. |
| `/about` | About Bukka. |
| `/faqs` | Frequently asked questions. |
| `/contact` | Contact form and contact information. |
| `/book-a-table` | Multi-step reservation form. |
| `/cart` | Cart contents and quantity management. |
| `/checkout` | Checkout form and order summary. |
| `/reservation-confirmation` | Reservation confirmation entry route. |
| `/reservation-confirmation/:bookingId` | Reservation confirmation for a saved booking. |
| `/order-confirmation/:orderId` | Confirmation for a saved local order. |
| `/privacy-policy` | Privacy and local-storage information. |
| `/terms-of-service` | Terms of service. |

### Account routes

`/account` redirects to `/account/profile`.

| Route | Purpose |
| --- | --- |
| `/account/profile` | Customer profile details. |
| `/account/orders` | Local order history. |
| `/account/orders/:orderId` | Local order details. |
| `/account/wishlist` | Saved meals. |
| `/account/bookings` | Reservation history. |
| `/account/bookings/:bookingId` | Reservation details. |
| `/account/addresses` | Saved delivery addresses. |
| `/account/settings` | Communication preferences and settings. |

Unknown paths render the application's not-found page.

## Architecture

```text
src/
├── App.jsx                 # Router, lazy routes, loading and error boundaries
├── main.jsx                # React entry point and context providers
├── assets/                 # Brand assets and icon components
├── components/             # Shared navigation, forms, cards, dialogs, and UI
├── context/                # Cart, profile, and wishlist providers/reducers
├── data/                   # Local menu data
├── hooks/                  # Reusable React hooks
├── layouts/                # Default and account layouts
├── pages/                  # Customer-facing and account pages
└── utils/                  # Formatting, validation, persistence, and data helpers

public/images/              # Public meal and brand images
tests/
├── e2e/                    # Playwright browser regression tests
└── unit/                   # Focused utility tests
```

`DefaultLayout` provides the main navbar and footer around customer-facing pages. `AccountLayout` provides account navigation around account pages. Route pages are lazy-loaded from `App.jsx`, while `main.jsx` supplies the shared cart, profile, and wishlist contexts.

## Implementation highlights

### Client-side state and persistence

The cart uses a reducer and provider, validates catalog items while restoring state, and persists to the `bukka_cart` local-storage key. Wishlist, profile, addresses, orders, bookings, and settings use dedicated utilities and browser-storage keys. Recovery logic filters malformed, stale, duplicate, unavailable, or unknown records where the relevant feature requires it.

### Checkout and orders

Checkout can prefill saved addresses and validates order items against the local catalog before calculating totals. Completed demo orders are stored as snapshots under `bukka_orders`, preserving the historical item and price information used by confirmation and account views.

### Reservations and account flows

The reservation flow validates each step before moving forward and stores bookings under `bukka_bookings`. Account pages expose local profile, order, wishlist, booking, address, and settings management. These flows model the client-side experience without claiming server-side identity or fulfillment.

### Responsive and accessible UI

The navigation changes to a mobile menu at smaller widths while keeping account and cart controls available. Dialog interactions include keyboard focus handling, and forms expose validation and feedback states intended for keyboard and screen-reader users.

### Loading and resilience

Route-level lazy loading reduces the initial application bundle. A loading fallback is shown while pages are fetched, and the route error boundary provides retry and home-navigation recovery when a lazy route fails.

## Testing

Focused utility tests cover currency formatting and random-character generation:

```bash
npm run test:unit
```

The Playwright suite runs the application through the configured Vite server with Chromium and covers smoke, responsive audit, navigation/menu/search, cart/wishlist, checkout/orders, account/profile/addresses, reservations/bookings/newsletter, settings/information pages, modal accessibility, persistence resilience, and data-integrity scenarios:

```bash
npm run test:e2e
```

The Playwright configuration is in `playwright.config.js`. Test artifacts are written to `test-results/`, which is ignored by Git.

For a production-build check, run:

```bash
npm run lint
npm run build
git diff --check
```

## Demo limitations

This repository demonstrates frontend behavior rather than a production ordering service:

- Menu data, customer details, cart contents, wishlist entries, orders, bookings, addresses, and settings are stored in browser `localStorage`.
- There is no real authentication or authorization. Account navigation is a local demo and does not represent an authenticated customer session.
- There is no backend API, database, order fulfillment, inventory enforcement, or server-side price validation.
- Payments are not connected to a payment provider.
- Reservations are not checked against real-time restaurant availability.
- Contact and newsletter interactions are demo-only; no messages or emails are delivered to a support team or mailing provider.
- Browser storage is user-editable and should not be treated as a trusted data boundary.
- No verified live deployment URL is included in this repository.

## Future improvements

Potential next steps, clearly outside the current frontend demo, include:

- Add a backend API and database for menu, inventory, orders, bookings, profiles, and addresses.
- Add real authentication, authorization, session management, and server-side account protection.
- Integrate secure payment processing and order-status updates.
- Connect reservations to real availability and restaurant operations.
- Move image delivery to an optimized production pipeline or CDN.
- Add a deployed environment, production monitoring, and environment-specific configuration.
- Expand automated accessibility, performance, and cross-browser coverage.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE) for the full text.

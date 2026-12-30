# Adaptive E-commerce Platform

A configurable React and Vite storefront that presents five distinct shopping experiences from the same products and application code.

The project includes adaptive navigation, themes, homepage ordering, product-card variants, search, filters, product details, wishlist, cart, checkout, account dashboard, customization, responsive layouts, and GitHub Pages deployment.

## Table of contents

- [Live deployment](#live-deployment)
- [Quick start](#quick-start)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Experience profiles](#experience-profiles)
- [Configuration architecture](#configuration-architecture)
- [API integration guide](#api-integration-guide)
- [API endpoint contracts](#api-endpoint-contracts)
- [API configuration](#api-configuration)
- [Local demo behavior](#local-demo-behavior)
- [State and persistence](#state-and-persistence)
- [GitHub Pages deployment](#github-pages-deployment)
- [Adding a backend](#adding-a-backend)
- [Testing and validation](#testing-and-validation)
- [Known limitations](#known-limitations)

## Live deployment

The repository is configured to deploy to GitHub Pages from the `main` branch through GitHub Actions.

For a repository named `E-COMMERCE`, the expected URL is:

```text
https://lynton15.github.io/E-COMMERCE/
```

The app uses hash routing (`#home`, `#products`, `#cart`, etc.), so GitHub Pages does not need server-side rewrite rules for routes.

## Quick start

Requirements:

- Node.js 22 or newer
- npm

Install and run locally:

```bash
npm ci
npm run dev
```

The Vite development server prints the local URL, normally:

```text
http://localhost:5173
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## New light/dark and personalised experience enhancements

## Gender-based shopping experiences

The signed-in account's gender preference now determines a separate shopping catalogue and homepage experience. Supported values are Female, Male and Prefer not to say. The preference is saved with each mock account in `e-commerce-auth-users`, restored from `e-commerce-auth-session` after login or refresh, and remains separate from the existing behavioural Demo experience profiles.

`src/config/genderExperience/index.js` centralizes female, male and neutral experience configuration. Each configuration defines category ordering, navigation options, recommended categories, featured collections, shopping shortcuts, hero copy and promotional text. Existing behavioural profiles such as Deal Hunter, Premium, Explorer and Frequent Shopper continue to control layout, presentation and checkout behavior.

Female accounts receive the complete women's storefront, including women's fashion, dresses, tops, jeans, skirts, ethnic wear, footwear, handbags, beauty, makeup, skincare, jewellery, accessories and activewear. Male accounts receive men's fashion, shirts, T-shirts, trousers, footwear, watches, grooming, accessories, activewear and lifestyle electronics. Prefer not to say uses the neutral unisex catalogue.

Every product now has an explicit `audience` field: `female`, `male` or `unisex`. Search, category filters, product listings, recommendations and product details use the active gender experience. Unisex products appear in both female and male experiences. Existing products remain available and are marked `unisex`.

The existing Demo experience selector remains independent. Changing it does not overwrite the account's gender preference. The gender experience updates immediately after registration/login and is restored after refresh. Cart, wishlist, orders and saved items are stored per account email so switching accounts does not expose another account's shopping data.

The application now includes a global light/dark theme switcher in the second navbar and a fixed bottom-left switcher on the shared authentication page. Both switches use the same central `createThemeController` state. Light mode uses the existing minimal palette; dark mode uses the existing charcoal palette. The selected mode is saved in `localStorage` under `e-commerce-theme` and restored on refresh.

Theme changes use the View Transition API when available, with a circular clip-path reveal from the exact clicked button position. The reveal covers the viewport and respects `prefers-reduced-motion`. Browsers without View Transition API receive a short opacity transition fallback.

Login and signup share one React authentication component at `src/components/auth/index.js`. `/login` opens the shared authentication page with Login displayed first; `/register` opens the same shared page with Signup initially displayed. Clicking Sign up or Sign in switches forms in place with a polished CSS transition and no route navigation or browser refresh. Both forms use the exact same centered card dimensions and positioning. Signup validates required fields, email, phone, positive age, password length, password confirmation, and duplicate email. Forgot password is explicitly a frontend demonstration.

Authentication is frontend-only mock authentication. Users and sessions are stored in `localStorage` (`e-commerce-auth-users` and `e-commerce-auth-session`). This is demo persistence, not production security. Registration stores profile fields and `womenExperienceEligible`. Login restores the saved account and session; logout removes the session and resets the active profile user.

Automatic Women-specific eligibility is assigned during registration only when gender is female and age is 18 through 25 inclusive. The eligibility is stored with the registered account and preserved on login. It is independent from the existing Demo experience dropdown. Women is not added to that dropdown, and changing dropdown experiences does not overwrite eligibility.

Eligible users receive a Women link in the customer navigation and can open `/women`. The dedicated storefront includes fashion hero content, category navigation, featured collections, trending products, new arrivals, beauty/makeup, recommended products, and promotions. It is an additional experience; eligible users still have access to Home, Shop, Categories, Wishlist, Cart, Profile, and every existing demo experience.

The Women products are added to the existing `PRODUCTS` array and existing product pipeline. They therefore use the existing search, category filters, sorting, product details, cart, wishlist, recommendations, and mock API fallback. Additional categories include Dresses, Tops, Jeans, Skirts, Ethnic Wear, Footwear, Handbags, Makeup, Skincare, Beauty Accessories, and Fashion Accessories.

Project architecture additions:

- `src/components/auth/index.js` — shared centered Login/Signup authentication component.
- `src/components/auth/validation.js` — shared login/signup validation helpers.
- `src/pages/Women/index.js` — dedicated Women storefront setup.
- `src/context/UserContext/index.js` — mock registration/login/logout/session persistence.
- `src/context/ThemeContext/index.js` — global light/dark switch and ripple transition.
- `src/data/products/index.js` — Women products in the existing product array.
- `src/data/categories/index.js` — additional Women categories.

## Available scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Creates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally for verification. |

## Project structure

```text
.
├── .github/workflows/deploy.yml  # GitHub Pages deployment workflow
├── public/                       # Static public files
├── src/
│   ├── components/               # Reusable UI and imperative page components
│   ├── config/                   # Profiles, themes, navigation, homepage, CTA, filters
│   ├── context/                  # Cart, theme, UI config, and user stores
│   ├── data/                     # Local mock products, categories, users, and statuses
│   ├── pages/                    # Page setup and page-level behavior
│   ├── utils/index.js            # API helper, storage, filtering, and formatting
│   ├── main.js                   # React app, routes, stores, and global actions
│   └── style.css                 # Global design system and responsive styles
├── index.html                    # Vite entry page
├── vite.config.js                # Relative asset base for GitHub Pages
└── package.json
```

## Experience profiles

The experience switcher appears in the dynamic navigation and can switch between:

1. New User / Default
2. Deal Hunter
3. Premium Shopper
4. Frequent Shopper
5. Explorer
6. Accessibility Focused

Each profile changes the:

- Theme and visual personality
- Navigation labels and order
- Homepage section order and visibility
- Category order and layout
- Product-card variant
- CTA labels and priorities
- Dashboard content
- Layout density
- Checkout flow

The profile is saved in browser local storage as `e-commerce-customer-profile`.

## Configuration architecture

### Central profile configuration

`src/config/personalization/index.js`

`EXPERIENCE_PROFILES` is the primary profile registry. It combines:

- Profile labels
- Theme names
- Navigation items
- Homepage configuration
- Category order
- Product-card variant
- CTA variant
- Layout density
- Checkout flow
- Dashboard sections

Use `getExperienceProfile(profile)` to retrieve a profile safely.

### Navigation

`src/config/navigation/index.js`

Contains:

- `PROFILE_NAVIGATION` — item labels, icons, order, and destinations
- `NAVIGATION_ICONS` — inline SVG paths

`src/components/navigation/index.js`

Reads the centralized profile navigation, renders desktop and mobile navigation, and provides the experience switcher.

### Homepage

`src/config/homepage/index.js`

Contains `PROFILE_HOMEPAGES`, including:

- Hero variant
- Hero overrides
- Section order
- Quick actions
- Profile-specific section titles

`src/pages/Home/index.js`

Renders the configured homepage sections using shared section and product-card components.

### Themes

`src/config/themes/index.js`

Contains theme tokens and profile-to-theme mappings.

`src/context/ThemeContext/index.js`

Applies themes immediately and persists the selected appearance.

### Product cards and CTAs

- `src/config/productCards/index.js` — card variants
- `src/config/ctas/index.js` — CTA labels, styles, priorities, and sizes
- `src/components/product/index.js` — shared product-card renderer
- `src/components/common/index.js` — shared CTA renderer

### Filters

- `src/config/filters/index.js` — filter labels and select options
- `src/components/filters/index.js` — filter form, chips, drawer behavior, and apply/clear actions

### Categories

`src/data/categories/index.js`

Contains category definitions and profile-specific category order.

## API integration guide

The frontend is API-ready but does not require a backend for local use.

If no API base URL is configured, the application automatically uses mock data and browser local storage. This behavior is implemented in `src/utils/index.js`.

### All API access locations

The following table lists every place that currently accesses or delegates API behavior.

| Purpose | File | Function / location | API operation |
| --- | --- | --- | --- |
| Central API request handler | `src/utils/index.js` | `apiRequest()` | Builds the URL, sends fetch requests, parses JSON, and raises errors |
| API base URL reading | `src/utils/index.js` | `getApiBaseUrl()` | Reads local storage or `VITE_API_BASE_URL` |
| API base URL writing | `src/utils/index.js` | `setApiBaseUrl()` | Saves or clears the API base URL |
| Product list | `src/utils/index.js` | `fetchProducts()` | `GET /products?query=...` |
| Product details | `src/utils/index.js` | `fetchProduct()` | `GET /products/:id` |
| Create order | `src/utils/index.js` | `createOrderApi()` | `POST /orders` |
| Load orders | `src/utils/index.js` | `fetchOrdersApi()` | `GET /orders` |
| Update current user | `src/utils/index.js` | `updateUserApi()` | `PUT /users/me` |
| Order state integration | `src/context/CartContext/index.js` | `placeOrder()` | Calls `createOrderApi()` |
| User state integration | `src/context/UserContext/index.js` | `updateUser()` | Calls `updateUserApi()` |
| API URL form | `src/pages/Customize/index.js` | `setupCustomizePage()` | Saves the API base URL through `uiConfigStore` |
| API URL state | `src/context/UIConfigContext/index.js` | `createUIConfigStore()` | Stores and persists `apiBaseUrl` |
| Products page | `src/pages/Products/index.js` | `setupProductsPage()` | Calls `fetchProducts()` |
| Product details page | `src/pages/ProductDetails/index.js` | `setupProductDetailsPage()` | Calls `fetchProduct()` |
| Checkout page | `src/pages/Checkout/index.js` | `setupCheckoutPage()` | Uses user update and order placement |
| Account page | `src/pages/Profile/index.js` | `setupProfilePage()` | Uses user update |

There are no hidden API calls elsewhere. Product pages and state contexts are the application-level call sites.

## API endpoint contracts

The API base URL should not include a trailing slash.

Example:

```text
https://api.example.com
```

The frontend sends requests to:

```text
https://api.example.com/products
https://api.example.com/products/:id
https://api.example.com/orders
https://api.example.com/users/me
```

### `GET /products`

Used by `fetchProducts()` for product listing, search, filtering, and sorting.

Query parameters:

| Parameter | Example | Purpose |
| --- | --- | --- |
| `query` | `earbuds` | Text search |
| `category` | `Audio` | Category filter |
| `maxPrice` | `5000` | Maximum price |
| `brand` | `Aural` | Brand filter |
| `rating` | `4` | Minimum rating |
| `size` | `Standard` | Size filter |
| `color` | `Black` | Color filter |
| `discount` | `10` | Minimum discount percentage |
| `availability` | `in-stock` | Availability filter |
| `sort` | `price-low` | Sorting |

Supported sort values:

- `price-low`
- `price-high`
- `rating`
- `discount`

Expected response:

```json
[
  {
    "id": 1,
    "name": "Daily Wireless Earbuds",
    "category": "Audio",
    "brand": "Aural",
    "price": 2499,
    "previousPrice": 3299,
    "rating": 4.6,
    "reviews": 284,
    "size": "Standard",
    "color": "Black",
    "available": true,
    "description": "Compact everyday earbuds..."
  }
]
```

The frontend requires at least `id`, `name`, `category`, and `price`. Other fields are optional and improve filters and detail presentation.

### `GET /products/:id`

Expected response:

```json
{
  "id": 1,
  "name": "Daily Wireless Earbuds",
  "category": "Audio",
  "brand": "Aural",
  "price": 2499,
  "previousPrice": 3299,
  "rating": 4.6,
  "reviews": 284,
  "size": "Standard",
  "color": "Black",
  "available": true,
  "description": "Compact everyday earbuds..."
}
```

### `POST /orders`

Request body sent by `createOrderApi()`:

```json
{
  "customer": {
    "name": "Customer Name",
    "email": "customer@example.com",
    "phone": "0000000000",
    "address": "Delivery address",
    "city": "City",
    "postalCode": "000000",
    "paymentMethod": "Cash on delivery",
    "delivery": "Standard"
  },
  "items": [
    {
      "id": 1,
      "name": "Daily Wireless Earbuds",
      "category": "Audio",
      "price": 2499,
      "quantity": 1
    }
  ],
  "total": 2499
}
```

Expected response:

```json
{
  "id": "ORD-123",
  "status": "Confirmed",
  "createdAt": "2026-12-28T12:00:00.000Z",
  "customer": {},
  "items": [],
  "total": 2499
}
```

The frontend requires `id`, `status`, `createdAt`, `items`, and `total` for order display.

### `GET /orders`

Expected response:

```json
[
  {
    "id": "ORD-123",
    "status": "Confirmed",
    "createdAt": "2026-12-28T12:00:00.000Z",
    "items": [],
    "total": 2499
  }
]
```

`fetchOrdersApi()` is available but the current orders page uses the local commerce store. Replace that call site if backend order loading is required.

### `PUT /users/me`

Request body:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "0000000000",
  "address": "Delivery address",
  "city": "City",
  "postalCode": "000000"
}
```

Expected response:

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "0000000000",
  "address": "Delivery address",
  "city": "City",
  "postalCode": "000000"
}
```

The frontend merges the response into its current user state.

## API configuration

There are two supported ways to configure the API base URL.

### Option 1: UI configuration

Open:

```text
#customize
```

Enter the API base URL in **API base URL** and save.

The value is stored in browser local storage under:

```text
e-commerce-api-base-url
```

This is handled by:

- `src/pages/Customize/index.js`
- `src/context/UIConfigContext/index.js`
- `src/utils/index.js`

### Option 2: Environment variable

Create `.env.local`:

```env
VITE_API_BASE_URL=https://api.example.com
```

The value is read by `getApiBaseUrl()` in `src/utils/index.js`.

Precedence:

1. Browser local storage value
2. `VITE_API_BASE_URL`
3. Empty string, which activates local demo fallbacks

The UI value takes precedence over the environment value.

### CORS requirements

The API server must allow browser requests from the frontend origin.

For local development, the origin is usually:

```text
http://localhost:5173
```

For GitHub Pages, the origin is:

```text
https://lynton15.github.io
```

The API server should allow the required HTTP methods:

- `GET`
- `POST`
- `PUT`
- `OPTIONS`

It should also allow:

```text
Content-Type
Accept
```

If authentication is added, update `apiRequest()` to include the required authorization headers.

## Local demo behavior

When no API base URL is configured:

- Products come from `src/data/products/index.js`
- Product filtering and sorting run in `src/utils/index.js`
- Orders are generated locally with `ORD-*` IDs
- User updates return the submitted user object
- Cart, wishlist, orders, saved items, and configuration use browser local storage

This allows all shopping interactions to run without a backend.

The local fallback for `fetchProducts()` is `filterLocalProducts()`. The fallback for `fetchProduct()` searches the local product array.

## State and persistence

### Commerce store

`src/context/CartContext/index.js`

Manages:

- Cart
- Wishlist
- Orders
- Saved-for-later items
- Quantity changes
- Cart totals
- Order placement

### User store

`src/context/UserContext/index.js`

Manages current account and delivery details.

### UI configuration store

`src/context/UIConfigContext/index.js`

Manages:

- API base URL
- Layout density
- Navigation shortcuts
- Accessibility settings

### Local storage keys

| Key | Data |
| --- | --- |
| `e-commerce-api-base-url` | API base URL |
| `e-commerce-cart` | Cart items |
| `e-commerce-wishlist` | Wishlist items |
| `e-commerce-orders` | Local orders |
| `e-commerce-saved-for-later` | Saved cart items |
| `e-commerce-recent-searches` | Recent search terms |
| `e-commerce-user` | Account and delivery details |
| `e-commerce-ui-config` | Layout and accessibility configuration |
| `e-commerce-customer-profile` | Selected experience profile |
| `e-commerce-theme` | Selected appearance |

Corrupted JSON is ignored safely by `readStorage()` in `src/utils/index.js`.

## GitHub Pages deployment

The deployment workflow is:

```text
.github/workflows/deploy.yml
```

It runs on:

- Pushes to `main`
- Manual `workflow_dispatch`

The workflow:

1. Checks out the repository
2. Sets up Node.js 22
3. Runs `npm ci`
4. Runs `npm run build`
5. Uploads `dist/`
6. Deploys to GitHub Pages

### GitHub repository settings

After pushing the workflow:

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. Push a commit to `main`.
5. Open the deployment URL shown in the Actions workflow.

### Relative paths

`vite.config.js` sets:

```js
base: './'
```

This produces relative asset URLs suitable for a project GitHub Pages URL such as:

```text
https://lynton15.github.io/E-COMMERCE/
```

### Hash routing

The application uses `HashRouter` in `src/main.js`.

URLs look like:

```text
https://lynton15.github.io/E-COMMERCE/#products
https://lynton15.github.io/E-COMMERCE/#product/1
https://lynton15.github.io/E-COMMERCE/#checkout
```

Hash routes do not require a `404.html` fallback.

## Adding a backend

For a complete backend integration:

1. Configure the API base URL in `#customize` or with `VITE_API_BASE_URL`.
2. Implement endpoints matching the contracts above.
3. Ensure CORS permits the GitHub Pages origin.
4. Return JSON with the documented fields.
5. Verify product search and filters with the backend.
6. Verify order creation and order loading.
7. Verify user update and saved delivery details.
8. Add authentication headers in `apiRequest()` if required.
9. Add authentication/session handling to the frontend.

To use backend orders instead of local order state:

- Update `src/pages/Orders/index.js`
- Call `fetchOrdersApi()` from `src/utils/index.js`
- Handle loading, empty, and error states

To use backend cart or wishlist:

- Extend `src/context/CartContext/index.js`
- Add API functions to `src/utils/index.js`
- Keep local persistence as an offline fallback if desired

## Testing and validation

Run the production build:

```bash
npm run build
```

For browser testing:

```bash
npm run dev
```

Then verify:

- All experience profiles
- Profile switcher persistence
- Theme and customization changes
- Search and filters
- Product details and gallery
- Cart quantities and removal
- Save-for-later
- Coupon validation
- Wishlist actions
- New-user and returning-user checkout
- Account editing
- Empty, loading, and error states
- Desktop, tablet, and mobile layouts
- GitHub Pages asset paths

## Known limitations

- Payment processing is demonstration-only.
- The app does not include a backend or database.
- Authentication is demo-only.
- Orders are local when no API is configured.
- `fetchOrdersApi()` exists but the current orders page uses local commerce state.
- External product images depend on third-party image URLs and may require network access.
- API authentication is not implemented.
- GitHub Pages serves static files only; backend services must be hosted separately.

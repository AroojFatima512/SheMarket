# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**SheMarket** — an AI-powered women's skills marketplace (Daraz/Amazon-style e-commerce). Women entrepreneurs register as sellers; customers browse, search, and purchase. Deployed on Vercel (frontend) with a Node/Express API backend.

## Development Commands

### Backend (runs on port 5000)
```bash
cd backend
npm run dev        # nodemon server.js
npm start          # node server.js (production)
```

### Frontend (runs on port 5173)
```bash
cd frontend
npm run dev        # vite dev server
npm run build      # production build → dist/
npm run lint       # eslint
npm run preview    # preview the dist/ build
```

### Utility / Seed scripts (run from `backend/`)
```bash
node seed.js                      # seed initial data
node seeder/seedProducts.js       # seed products only
node migrateSlugs.js              # backfill slugs on existing records
node add_sellers_products.js      # add test sellers + products
node scratch_populate_artisans.js # populate artisan profiles
```

## Environment Variables

**`backend/.env`** (required keys):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecom_project
JWT_SECRET=...
GEMINI_API_KEY=...
GROQ_API_KEY=...
OPENAI_API_KEY=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
SMTP_USER=...
SMTP_PASS=...
```

**`frontend/.env`** (required keys):
```
VITE_API_BASE_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=...
```

The Vite dev server proxies `/api/*` → `http://localhost:5000` (see `vite.config.js`), so relative `/api/...` URLs work in development. In components, always import from `src/utils/apiConfig.js` instead of hardcoding `localhost:5000`.

## Architecture

### Backend (`backend/`)
Standard Express MVC with ES modules (`"type": "module"`):

```
server.js              ← entry point; wires routes, Socket.io, MongoDB
routes/                ← one file per domain (userRoutes, productRoutes, …)
controllers/           ← business logic (userController, productController, …)
models/                ← Mongoose schemas (User, Product, Order, Category, …)
middleware/
  authMiddleware.js    ← protect (JWT), admin, seller guards
utils/
  slugify.js           ← shared slug generator (used in User & Product pre-save hooks)
  distanceCalc.js      ← delivery charge formula: base + distance + weight
  generateToken.js     ← JWT sign
  sendEmail.js         ← nodemailer wrapper
seeder/                ← seed scripts
```

**API route prefixes:**
| Prefix | File |
|--------|------|
| `/api/users` | userRoutes.js |
| `/api/products` | productRoutes.js |
| `/api/orders` | orderRoutes.js |
| `/api/ai` | aiRoutes.js |
| `/api/categories` | categoryRoutes.js |
| `/api/coupons` | couponRoutes.js |
| `/api/analytics` | analyticsRoutes.js |
| `/api/blogs` | blogRoutes.js |
| `/` | seoRoutes.js (sitemap, robots.txt) |

**Real-time:** Socket.io runs on the same HTTP server. Clients join a room named after their `userId` to receive order-tracking updates pushed by the server.

**AI layer (`controllers/aiController.js`):** Lazily initialises three AI clients — Gemini (`@google/genai`), OpenAI, and Groq (OpenAI-compatible). The active model is selected per-request via `req.body.model`. The chatbot endpoint (`POST /api/ai/chat`) fetches live product/order data from MongoDB and embeds it in the prompt before calling the AI.

**Auth:** JWT stored client-side in `localStorage` under `userInfo.token`. Three roles: `customer`, `seller`, `admin`. The `protect` middleware verifies the bearer token; `admin` and `seller` middleware check the role. Google OAuth is handled via `google-auth-library` on the backend.

**Image uploads:** Multer + `multer-storage-cloudinary` (Cloudinary). Local fallback uses `/uploads` static directory.

**Slugs:** Both `User` and `Product` models auto-generate a `slug` in a `pre('save')` hook via `utils/slugify.js`. Product pages are accessed at `/product/:slug`.

### Frontend (`frontend/src/`)

React 19 SPA with React Router v7. Global state (cart, wishlist) lives in `App.jsx` and is passed down as props. Wishlist is persisted to `localStorage` and synced to the backend via `PUT /api/users/profile/sync`.

```
App.jsx               ← router, global cart/wishlist state
pages/                ← full page views
  Home.jsx
  Shop.jsx            ← product listing + filters
  ProductDetail.jsx   ← /product/:slug
  Cart.jsx
  AuthPage.jsx        ← login/register/Google OAuth
  CustomerDashboard.jsx
  SellerDashboard.jsx
  AdminDashboard.jsx  ← analytics, user/product/order management
  VirtualShopperPage.jsx ← AI chatbot UI
  SellersPage.jsx
components/           ← reusable UI pieces
  Navbar.jsx
  Footer.jsx
  ProtectedRoute.jsx  ← wraps role-checked routes
  SEO.jsx             ← injects meta tags per page
  TrackingTimeline.jsx
  HeroSlider.jsx
  DynamicProductGrid.jsx
  AIOptimizationSuggestions.jsx
utils/
  apiConfig.js        ← all API endpoints + getImageUrl() + getAuthHeaders()
```

**Route protection:** `ProtectedRoute` reads `userInfo` from `localStorage` and checks `allowedRoles`. Unauthenticated users are redirected to `/login`.

**Chatbot widget:** A floating button (bottom-right) links to `/ai-shopper`. The `VirtualShopperPage` sends conversation history to `POST /api/ai/chat` and can directly manipulate the cart via the `addToCart`/`removeFromCartByName` props.

## Key Patterns

- **API calls in frontend:** Always use `API_ENDPOINTS.*` from `src/utils/apiConfig.js`. For image URLs use `getImageUrl()`, for auth headers use `getAuthHeaders(token)`.
- **Slugs in URLs:** Products → `/product/:slug`, artisans/sellers linked by slug. Never use raw MongoDB `_id` in public-facing URLs.
- **Delivery cost formula:** `Base Cost + Distance Cost + Weight Cost` (implemented in `backend/utils/distanceCalc.js`).
- **ES modules throughout:** Both backend and frontend use `import`/`export`. Backend `package.json` has `"type": "module"`.
- **Socket.io:** Must use `httpServer.listen(...)` not `app.listen(...)` — already done in `server.js`. Import `io` from `server.js` when emitting from controllers.

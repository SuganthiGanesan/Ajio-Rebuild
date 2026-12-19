# AJIO Rebuilt — Full-Stack Fashion E-Commerce Platform

An AJIO-inspired fashion & lifestyle e-commerce web application built for the **Reverse.Rebuilt.101** challenge. Features a 55-product fashion/lifestyle catalogue, Redux + Supabase cart & wishlist synchronization, transactional PostgreSQL checkout & order management, a catalogue-grounded Style Assistant, and off-thread CLIP neural visual product search.

---

## Tech Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Frontend Framework** | React + Vite | `react ^19.0.0`, `vite ^6.1.0` |
| **Styling & Icons** | Tailwind CSS + Lucide React | `tailwindcss ^4.0.6`, `lucide-react ^0.475.0` |
| **Routing** | React Router DOM | `react-router-dom ^7.1.5` (Protected routes + SPA fallback) |
| **State Management** | Redux Toolkit + React Redux | `@reduxjs/toolkit ^2.5.0`, `react-redux ^9.2.0` |
| **Backend & Auth** | Supabase | `@supabase/supabase-js ^2.49.1` (Auth, PostgreSQL, RLS, RPCs) |
| **Visual Search AI** | Hugging Face Transformers.js (ONNX Web Worker) | `@huggingface/transformers ^4.3.2` (`Xenova/clip-vit-base-patch32`, `q8`) |
| **Hosting** | Vercel | SPA rewrite configuration via `vercel.json` |

---

## System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Browser Client (React 19 + Vite 6 + Tailwind CSS v4)"]
        UI["UI Pages & Features<br/>Home, PLP, PDP, Cart, Wishlist, Checkout, Orders, Profile, Auth"]
        Router["React Router DOM v7<br/>MainLayout / AuthLayout / ProtectedRoute"]
        Redux["Redux Toolkit Store<br/>auth | catalog | cart | wishlist | imageSearch | ui"]
        AuthSync["useAuthSync Hook<br/>Session Hydration & Guest-to-DB Merge"]
        LocalStorage["Browser localStorage<br/>Guest Cart, Wishlist & Runtime CLIP Cache"]
        Assistant["Style Assistant<br/>Catalogue-Based NLU + Outfit Composer"]
        Worker["Web Worker (clipWorker.js)<br/>Xenova/clip-vit-base-patch32 + ONNX WASM"]
        Embeddings["Cached 512-dim CLIP Vectors<br/>src/data/catalogClipEmbeddings.json"]
    end

    subgraph Supabase["Supabase Cloud Backend"]
        SupaAuth["Supabase Auth<br/>Email Signup, Login, Verification, Password Reset"]
        RLS["PostgreSQL + Row Level Security<br/>auth.uid() Owner Policies"]
        Tables["Tables<br/>profiles | addresses | cart_items | wishlist_items | orders | order_items"]
        Triggers["DB Triggers<br/>handle_new_user() & set_updated_at()"]
        RPC["Transactional RPCs<br/>place_order_from_cart() | cancel_user_order()"]
    end

    subgraph Hosting["Deployment & Asset Delivery"]
        Vercel["Vercel Hosting<br/>vercel.json SPA Rewrites"]
        HF["Hugging Face CDN<br/>CLIP Model Weights (Cached in Browser)"]
    end

    Router --> UI
    UI --> Redux
    UI --> Assistant
    Assistant -->|"Filters & Ranks 55-Item Catalogue"| Redux
    UI -->|"Query Image + Category"| Worker
    Worker -->|"512-dim Cosine Similarity"| Embeddings
    Worker -.->|"First-Run Model Weights"| HF
    Redux <-->|"Guest Mode"| LocalStorage
    AuthSync <-->|"Session & Merge Sync"| Redux
    AuthSync <-->|"Authenticated User Sync"| SupaAuth
    Redux <-->|"Authenticated Cart & Wishlist"| RLS
    UI -->|"Checkout & Orders"| RPC
    SupaAuth --> Triggers
    Triggers --> Tables
    RLS --> Tables
    RPC --> Tables
    Vercel --> Client
```

---

## Features Implemented (Stages 1–13)

### 1. Storefront Homepage & Responsive Navigation
- **Responsive Header & Mega Menus**: 5 departments (**Men**, **Women**, **Kids**, **Beauty**, **Home & Kitchen**) with desktop hover mega-menus, top utility strip (`Sign In` / user greeting + `Customer Care` + `Visit LUXE`), live cart/wishlist count badges, and a collapsible mobile navigation drawer.
- **Editorial Storefront Sections**: Promotional hero banner carousel with autoplay, prev/next controls & pagination indicators, Shop-by-Category tiles, Trending Brands grid, Featured Seasonal Collections, Promotional Offer carousel, Trending Products carousel, Wardrobe Inspiration + interactive FAQ accordion, and Newsletter banner.

### 2. Product Catalogue, Search, Filters & Product Detail Pages
- **55-Product Modular Catalogue**: Covers Men (12), Women (15), Kids (10), Beauty (8), and Home & Kitchen (10) in [products.js](file:///d:/Testing%20web/src/data/products.js).
- **Multi-Facet Filtering & Sorting**: Filter together by Category, Gender, Brand, Price Bucket, Size, Colour, and text search (`q`), plus sort by `Popularity`, `Price: Low to High`, `Price: High to Low`, `Newest`, and `Customer Rating`.
- **Product Detail Page (`/product/:slug`)**: Multi-image gallery switcher, colour swatch picker, size selector with per-size stock counts and out-of-stock guards, quantity stepper, promo discount breakdown (`% OFF`), delivery pincode checker, Add to Bag, Save to Wishlist, and related products carousel.

### 3. Persistent Shopping Cart & Wishlist (Guest + Supabase Sync)
- **Full Shopping Bag (`/cart`, `/cart/bag`)**: Variant-keyed line items (`productId + size + color`), increment/decrement quantities capped by live stock, remove/clear actions, dynamic Bag MRP/discount/delivery fee calculations (`FREE` above ₹999), and coupon support (`NEW30` & `AJIO10`).
- **Wishlist (`/wishlist`)**: Save/remove products cleanly across ProductCard/PDP/Wishlist page, view saved styles, and one-click **Move to Bag** using valid variant stock checks.
- **Guest-to-User Merge**: Guests persist in `localStorage`; upon sign-in, [useAuthSync.js](file:///d:/Testing%20web/src/hooks/useAuthSync.js) hydrates sessions safely (StrictMode-resilient), merges guest `localStorage` cart and wishlist items into PostgreSQL (`cart_items` & `wishlist_items`) without duplicating variants, clears guest storage after confirmation, and resets in-memory state on sign-out.

### 4. Supabase Authentication, RLS Security & User Profile
- **Auth Workflows**: Email/password Sign In (`/auth/login`), Create Account (`/auth/register`), Forgot Password (`/auth/forgot-password`), Password Reset (`/auth/reset-password`), and Email Verification (`/auth/verify-email`).
- **Protected Routes & PostgreSQL RLS**: [ProtectedRoute.jsx](file:///d:/Testing%20web/src/features/auth/ProtectedRoute.jsx) restricts `/profile`, `/checkout`, `/orders`, `/orders/:orderId`, and `/order-success/:orderId` to authenticated sessions with owner-only `auth.uid()` RLS policies across all 6 tables.
- **User Profile (`/profile`)**: Account overview sidebar linking to Personal Information, My Addresses (CRUD with `Home`/`Work`/`Other` tags & default toggle), My Orders, Wishlist, Account Settings, and Logout.

### 5. Transactional Checkout & Order Management
- **Multi-Section Checkout (`/checkout`)**: Saved delivery address selector & inline Add/Edit/Delete/Default form, order item review, shared promo/pricing summary, **Cash on Delivery**, and clearly labeled **Simulated Online Payment** (`simulated_unpaid` — zero card/CVV collection), with double-submit lock & `idempotency_key` deduplication.
- **Atomic PostgreSQL RPCs** ([stage11_checkout_orders.sql](file:///d:/Testing%20web/supabase/migrations/stage11_checkout_orders.sql)): `place_order_from_cart` verifies `auth.uid()`, address ownership, and `cart_items` stock, recalculates discounts/coupons/delivery in SQL, creates `orders` + `order_items`, and clears `cart_items` in a single atomic transaction; `cancel_user_order` restricts cancellations strictly to owned orders in `Placed` or `Processing` state.
- **Order Pages**: Order Confirmation (`/order-success/:orderId`), My Orders newest-first list (`/orders`), and Order Details (`/orders/:orderId`) with stored `Placed → Processing → Shipped → Delivered` timeline.

### 6. Catalogue-Grounded Style Assistant
- **Floating Style Assistant (`Style AI`)**: Accessible across storefront routes with minimize, close, reset, prompt chips, empty-input validation, and active preference pills.
- **Natural-Language Matching & Outfit Composer**: Extracts gender, occasion, style, max budget, colours, and follow-up refinements via [assistantUtils.js](file:///d:/Testing%20web/src/features/fashion-assistant/assistantUtils.js) & [recommendationEngine.js](file:///d:/Testing%20web/src/features/fashion-assistant/recommendationEngine.js), assembling compatible `top + bottom + footwear` or single-anchor `dress` / `complete_set` combinations with one-click **Add Complete Outfit to Bag**, individual **Add to Bag**, **Wishlist**, and **View Product**.

### 7. CLIP Image-Based Visual Search (`/image-search`)
- **Upload & Validation UI**: Header camera button opens drag-and-drop / file-picker modal supporting JPG, JPEG, PNG, and WEBP (up to `5 MB`) with preview, replace, and remove controls.
- **Two-Stage CLIP Visual Matching**: Stage A scopes by selected category (`Footwear`, `Tops`, `Bottoms`, `Dresses`, `Complete Sets`, `Accessories`, `Beauty`, `Home & Kitchen`, or `All Categories`) to prevent unrelated cross-category matches; Stage B runs `Xenova/clip-vit-base-patch32` (`q8`) off-thread in [clipWorker.js](file:///d:/Testing%20web/src/features/image-search/clipWorker.js) to compute 512-dim normalized cosine similarity against cached product photo vectors ([catalogClipEmbeddings.json](file:///d:/Testing%20web/src/data/catalogClipEmbeddings.json)), integrated with storefront filters and sorting.

---

## Project Structure

```text
ajio-rebuilt/
├── scripts/
│   └── generateCatalogEmbeddings.mjs   # Generates 512-dim CLIP vectors for all 55 products
├── supabase/
│   ├── schema.sql                      # Base PostgreSQL tables, triggers & RLS policies
│   └── migrations/
│       └── stage11_checkout_orders.sql # Stage 11 columns & transactional checkout/cancel RPCs
├── src/
│   ├── components/                     # Common UI, Header, MegaMenu, Footer, Home & ProductCards
│   ├── data/                           # 55-product catalog, navigation, home promos & CLIP cache JSON
│   ├── features/
│   │   ├── auth/                       # ProtectedRoute & SupabaseNotice
│   │   ├── cart/                       # CartItemRow & CartSummary
│   │   ├── catalog/                    # FilterPanel, FilterDrawer, SortBar & ActiveFilterChips
│   │   ├── checkout/                   # AddressManagerSection & PaymentMethodSection
│   │   ├── fashion-assistant/          # Floating Style Assistant UI, NLU & outfit recommendation engine
│   │   ├── image-search/               # Web Worker CLIP embeddings, modal upload & /image-search results
│   │   └── orders/                     # OrderStatusBadge, OrderProgressTracker & OrderDetailViewCard
│   ├── hooks/
│   │   └── useAuthSync.js              # Session bootstrap & guest-to-Supabase sync coordinator
│   ├── layouts/                        # MainLayout & AuthLayout
│   ├── pages/                          # Home, Listing, PDP, Cart, Wishlist, Checkout, Orders, Profile, Auth
│   ├── redux/                          # Store & slices (auth, cart, wishlist, catalog, imageSearch, ui)
│   ├── services/                       # Modular Supabase & catalog API clients
│   └── utils/                          # Currency, cart payload helpers & catalog filtering/sorting
├── index.html
├── package.json
├── vercel.json                         # SPA routing fallback rewrites
└── vite.config.js
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
# On Windows PowerShell with restricted script policies:
npm.cmd install
```

### 2. Configure Environment Variables
Create `.env.local` in the project root:
```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-supabase-anon-public-key>

# Optional future backend endpoints (never put secret keys in VITE_* variables)
# VITE_ASSISTANT_API_URL=
# VITE_IMAGE_SEARCH_API_URL=
```

### 3. Setup Supabase Database
1. Open your Supabase project's **SQL Editor**.
2. Execute [schema.sql](file:///d:/Testing%20web/supabase/schema.sql) to create tables, `handle_new_user()` profile trigger, and Row Level Security policies.
3. Execute [stage11_checkout_orders.sql](file:///d:/Testing%20web/supabase/migrations/stage11_checkout_orders.sql) to add order/address columns and the `place_order_from_cart` and `cancel_user_order` RPC functions.
4. Under **Authentication → URL Configuration**, add your local/deployed redirect URLs (`/auth/verify-email`, `/auth/reset-password`).

### 4. Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server (`http://localhost:5173`) |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the built `dist/` bundle locally |
| `node scripts/generateCatalogEmbeddings.mjs` | Re-generates `src/data/catalogClipEmbeddings.json` if `src/data/products.js` images change |

*(Note: In Windows PowerShell if `npm.ps1` execution is blocked, run `npm.cmd run dev` and `npm.cmd run build`.)*

---

## Deployment (Vercel)

1. Push the repository to GitHub and import it into **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel **Project Settings → Environment Variables**.
3. Client-side React Router routes (`/products`, `/product/:slug`, `/checkout`, `/orders`, `/image-search`, etc.) are preserved via [vercel.json](file:///d:/Testing%20web/vercel.json) rewrites to `/index.html`.
4. Add your production Vercel domain's `/auth/verify-email` and `/auth/reset-password` URLs to Supabase **Authentication → URL Configuration**.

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

## Key Features

### 1. Storefront, Discovery & Product Details
- **Responsive Header & Mega Menus**: 5 departments (**Men**, **Women**, **Kids**, **Beauty**, **Home & Kitchen**) with desktop hover mega-menus and mobile accordion drawer.
- **55-Product Catalogue**: Structured products across apparel, footwear, accessories, beauty, and home & kitchen with multi-facet filters (category, gender, brand, price bucket, size, colour), sorting (`Popularity`, `Price Low-High`, `Price High-Low`, `Newest`, `Rating`), and search.
- **Product Detail Page (`/product/:slug`)**: Multi-image gallery, colour/size selection with per-size stock checks, quantity stepper, promo discount calculation, and pincode availability checker.

### 2. Guest + Authenticated Cart & Wishlist Synchronization
- **Guests**: Cart items (keyed cleanly by `productId + size + color`), wishlist IDs, and coupons (`NEW30`, `AJIO10`) persist in `localStorage`.
- **Authenticated Users**: [useAuthSync.js](file:///d:/Testing%20web/src/hooks/useAuthSync.js) restores Supabase sessions cleanly across refreshes, ensures user profile creation, merges guest `localStorage` items into PostgreSQL (`cart_items` & `wishlist_items`) without duplicating variants, clears guest storage after sync, and resets memory state upon sign-out.

### 3. Authentication & Profile Management
- Complete email/password auth flows powered by Supabase Auth:
  - `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`
- Protected account & commerce routes guarded by [ProtectedRoute.jsx](file:///d:/Testing%20web/src/features/auth/ProtectedRoute.jsx) (`/profile`, `/checkout`, `/orders`, `/orders/:orderId`, `/order-success/:orderId`).
- Profile dashboard supporting personal info updates and delivery address management (`Home` / `Work` / `Other`, add, edit, delete, default).

### 4. Transactional Checkout & Order Management
- **Checkout (`/checkout`)**: Delivery address selection/CRUD, bag item review, shared promo/delivery math (`FREE` shipping ≥ ₹999), Cash on Delivery, and clearly labeled Simulated Online Payment (`simulated_unpaid` — no card/CVV collection).
- **Atomic PostgreSQL RPCs** ([stage11_checkout_orders.sql](file:///d:/Testing%20web/supabase/migrations/stage11_checkout_orders.sql)):
  - `place_order_from_cart`: Verifies `auth.uid()`, address ownership, `idempotency_key` deduplication, cart quantities vs `max_stock`, recalculates discounts/coupons/delivery in SQL, creates `orders` + `order_items`, and clears `cart_items` in a single atomic transaction.
  - `cancel_user_order`: Allows cancelling only owned orders in `Placed` or `Processing` status.
- **Order Views**: `/order-success/:orderId`, `/orders` (newest-first history), and `/orders/:orderId` (`Placed → Processing → Shipped → Delivered` timeline).

### 5. Catalogue-Grounded Style Assistant
- Floating chat widget (`Style AI`) powered by deterministic NLU preference extraction ([assistantUtils.js](file:///d:/Testing%20web/src/features/fashion-assistant/assistantUtils.js)) and [recommendationEngine.js](file:///d:/Testing%20web/src/features/fashion-assistant/recommendationEngine.js).
- Understands gender, occasion, style, budget ceilings, colours, and multi-turn refinements (`"Casual outfit under ₹2000"` → `"Only black colour"`).
- Suggests compatible outfit combinations respecting `top`, `bottom`, `dress`, and `complete_set` rules with one-click **Add to Bag**, **Wishlist**, **View Product**, and **Add Complete Outfit to Bag**.

### 6. CLIP Image-Based Product Search (`/image-search`)
- **Two-Stage Architecture**:
  - **Stage A (Category Scoping)**: Explicit category selection (`Footwear`, `Tops`, `Bottoms`, `Dresses`, `Complete Sets`, `Accessories`, `Beauty`, `Home & Kitchen`, or `All Categories`) prevents colour-only cross-category false matches.
  - **Stage B (CLIP Cosine Similarity)**: Extracts 512-dimensional normalized embeddings from uploaded JPG/JPEG/PNG/WEBP files (≤ 5 MB) inside [clipWorker.js](file:///d:/Testing%20web/src/features/image-search/clipWorker.js) using `Xenova/clip-vit-base-patch32` (`q8`), comparing cosine similarity against pre-cached embeddings ([catalogClipEmbeddings.json](file:///d:/Testing%20web/src/data/catalogClipEmbeddings.json)) of actual product photos.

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

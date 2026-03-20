# Dynamic White-Label E-commerce & Service Platform — Implementation Plan

A headless, clonable white-label platform that sells physical products (COD checkout) and offers professional services (lead-gen forms). The backend runs on Cloudflare Workers + Hono.js with D1/R2, the frontend is Next.js (App Router) + Tailwind CSS hosted on Vercel.

---

## Proposed Repository Structure

```
Worker-HUB/
├── api/                        # Cloudflare Worker (Hono.js)
│   ├── src/
│   │   ├── index.ts            # Hono app entry point
│   │   ├── routes/
│   │   │   ├── auth.ts         # POST /auth/login
│   │   │   ├── settings.ts     # GET/PUT /settings
│   │   │   ├── categories.ts   # CRUD /categories
│   │   │   ├── items.ts        # CRUD /items
│   │   │   ├── orders.ts       # CRUD /orders
│   │   │   └── upload.ts       # POST /upload (R2)
│   │   ├── middleware/
│   │   │   ├── auth.ts         # JWT verification
│   │   │   └── cors.ts         # CORS headers
│   │   ├── db/
│   │   │   └── schema.sql      # D1 migration
│   │   ├── webhooks/
│   │   │   └── dispatcher.ts   # Generic webhook dispatcher
│   │   └── types.ts            # Shared TS interfaces
│   ├── wrangler.toml           # Worker + D1 + R2 bindings
│   ├── package.json
│   └── tsconfig.json
│
├── web/                        # Next.js monorepo (Admin + Storefront)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (storefront)/   # Route group — public store
│   │   │   │   ├── page.tsx              # Home / catalog
│   │   │   │   ├── category/[slug]/page.tsx
│   │   │   │   ├── item/[id]/page.tsx
│   │   │   │   ├── cart/page.tsx
│   │   │   │   ├── checkout/page.tsx     # COD form
│   │   │   │   └── quote/page.tsx        # Service request form
│   │   │   ├── (admin)/        # Route group — admin panel
│   │   │   │   ├── layout.tsx            # Admin shell + auth guard
│   │   │   │   ├── dashboard/page.tsx
│   │   │   │   ├── items/page.tsx
│   │   │   │   ├── orders/page.tsx
│   │   │   │   ├── categories/page.tsx
│   │   │   │   └── settings/page.tsx     # Theme + store config
│   │   │   ├── layout.tsx      # Root layout (ThemeProvider)
│   │   │   └── globals.css     # CSS variables + Tailwind base
│   │   ├── components/
│   │   │   ├── ui/             # Reusable primitives
│   │   │   ├── storefront/     # Store-specific components
│   │   │   └── admin/          # Admin-specific components
│   │   ├── lib/
│   │   │   ├── api.ts          # Fetch wrapper for the Worker API
│   │   │   ├── theme.ts        # Theme provider + CSS var injection
│   │   │   └── cart.ts         # Client-side cart (localStorage)
│   │   └── hooks/
│   │       └── useTheme.ts
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## Phase 1 — Environment Setup & Project Scaffolding

### 1.1  API project (`api/`)

| Step | Detail |
|------|--------|
| Scaffold | `npm create cloudflare@latest ./api -- --template hono` |
| Configure `wrangler.toml` | Declare D1 database binding (`DB`), R2 bucket binding (`BUCKET`), env vars (`JWT_SECRET`, `WEBHOOK_URL`) |
| Install deps | `hono`, `@hono/zod-validator`, `jose` (JWT), `zod` |
| TypeScript | Strict mode, Cloudflare Workers types |

### 1.2  Web project (`web/`)

| Step | Detail |
|------|--------|
| Scaffold | `npx -y create-next-app@latest ./web --ts --tailwind --app --src-dir --eslint` |
| Tailwind CSS v4 | Uses the new `@theme` directive. Configure CSS variable-driven color tokens in `globals.css` |
| Install deps | `swr` (data fetching), `lucide-react` (icons), `zod` |
| Env vars | `NEXT_PUBLIC_API_URL` pointing to the Worker |

---

## Phase 2 — D1 Database Schema & Migrations

A single SQL migration file (`api/src/db/schema.sql`) applied via `wrangler d1 execute`.

```sql
-- Users (admin auth)
CREATE TABLE users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,           -- bcrypt hash
  created_at TEXT    DEFAULT (datetime('now'))
);

-- Store Settings (one row, id=1)
CREATE TABLE store_settings (
  id            INTEGER PRIMARY KEY DEFAULT 1,
  store_name    TEXT    NOT NULL DEFAULT 'My Store',
  logo_url      TEXT,
  theme_config  TEXT    NOT NULL DEFAULT '{}',  -- JSON: primary_color, secondary_color, layout_style
  contact_info  TEXT    DEFAULT '{}',            -- JSON: phone, email, address
  webhook_url   TEXT,                             -- external automation endpoint
  updated_at    TEXT    DEFAULT (datetime('now'))
);

-- Categories
CREATE TABLE categories (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE
);

-- Items (hybrid: product OR service)
CREATE TABLE items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  price       REAL    NOT NULL DEFAULT 0,
  type        TEXT    NOT NULL CHECK(type IN ('product','service')),
  meta_data   TEXT    DEFAULT '{}',    -- JSON: dynamic attributes (sizes, colors, specs)
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  image_url   TEXT,
  is_active   INTEGER DEFAULT 1,
  created_at  TEXT    DEFAULT (datetime('now'))
);

-- Orders (purchase OR service_request)
CREATE TABLE orders (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_details TEXT    NOT NULL DEFAULT '{}',  -- JSON: name, phone, address/location
  total_amount     REAL    DEFAULT 0,
  status           TEXT    DEFAULT 'pending',       -- pending → confirmed → shipped → delivered / contacted
  items            TEXT    NOT NULL DEFAULT '[]',   -- JSON array of {item_id, qty, price}
  order_type       TEXT    NOT NULL CHECK(order_type IN ('purchase','service_request')),
  notes            TEXT,
  created_at       TEXT    DEFAULT (datetime('now'))
);

-- Seed default admin
INSERT INTO users (username, password) VALUES ('admin', '<bcrypt_hash_placeholder>');
INSERT INTO store_settings (store_name) VALUES ('My Store');
```

> **Key design choice:** `meta_data` on `items` is stored as a JSON string. This enables dynamic attributes (clothing sizes, camera specs, etc.) without schema changes. The admin panel will render a dynamic key-value editor for this field.

---

## Phase 3 — Hono.js API (Cloudflare Workers)

### 3.1  App structure & middleware

```
src/index.ts       →  Hono app, mount route groups
src/middleware/     →  CORS (allow Vercel origin), JWT auth guard
```

- **CORS middleware**: Allow `OPTIONS` preflight; whitelist the Vercel domain (configurable via env).
- **Auth middleware**: Verify `Authorization: Bearer <jwt>` using `jose`. Applied to all `/admin/*` routes.

### 3.2  Route groups

| Route | Method | Auth? | Description |
|-------|--------|-------|-------------|
| `POST /auth/login` | POST | No | Validate username + password → return JWT |
| `GET /settings` | GET | No | Return public store settings (for storefront) |
| `PUT /admin/settings` | PUT | Yes | Update store settings (theme, name, logo, webhook) |
| `GET /categories` | GET | No | List all categories |
| `POST /admin/categories` | POST | Yes | Create category |
| `PUT /admin/categories/:id` | PUT | Yes | Update category |
| `DELETE /admin/categories/:id` | DELETE | Yes | Delete category |
| `GET /items` | GET | No | List items (filter by `type`, `category_id`) |
| `GET /items/:id` | GET | No | Single item detail |
| `POST /admin/items` | POST | Yes | Create item |
| `PUT /admin/items/:id` | PUT | Yes | Update item |
| `DELETE /admin/items/:id` | DELETE | Yes | Delete item |
| `GET /admin/orders` | GET | Yes | List all orders |
| `GET /admin/orders/:id` | GET | Yes | Single order detail |
| `PUT /admin/orders/:id` | PUT | Yes | Update order status |
| `POST /orders` | POST | No | Create new order (COD purchase or service request) |
| `POST /admin/upload` | POST | Yes | Upload image to R2, return public URL |

### 3.3  Webhook dispatcher

On every new `POST /orders`:
1. Save order to D1.
2. Read `webhook_url` from `store_settings`.
3. If set, `fetch(webhook_url, { method: 'POST', body: JSON.stringify(orderPayload) })` using `ctx.executionCtx.waitUntil()` so it doesn't block the response.
4. This allows the store owner to connect any automation (e.g., n8n, Make.com, a WhatsApp gateway).

---

## Phase 4 — Next.js Admin Panel (`(admin)` route group)

### 4.1  Auth flow

- Login page at `/admin/login` → calls `POST /auth/login` → stores JWT in an HTTP-only cookie or `localStorage`.
- `(admin)/layout.tsx` checks for valid JWT on every request; redirects to login if missing/expired.

### 4.2  Pages

| Page | Purpose |
|------|---------|
| `/admin/dashboard` | KPI cards (total orders, revenue, pending leads), recent activity |
| `/admin/items` | Data table with search, filter by type. CRUD modals. Dynamic `meta_data` key-value editor |
| `/admin/categories` | Simple CRUD list |
| `/admin/orders` | Data table, status badge, detail drawer. Filter by `order_type` |
| `/admin/settings` | Store name, logo upload (R2), **color pickers** for `primary_color` / `secondary_color`, layout style selector, webhook URL input |

### 4.3  Key interactions

- **Image upload**: Admin uploads → `POST /admin/upload` → returns R2 URL → stored in item's `image_url`.
- **Theme preview**: Settings page shows a live mini-preview of the storefront as the admin adjusts colors.

---

## Phase 5 — Next.js Storefront (`(storefront)` route group)

### 5.1  Data fetching strategy

- **Server Components** fetch data from the Worker API at request time (no caching initially; add ISR later).
- Use `React.cache()` to deduplicate fetches within a single request.
- Cart state lives in `localStorage` via a client-side hook.

### 5.2  Pages

| Page | Purpose |
|------|---------|
| `/` | Hero banner, featured items grid, categories strip |
| `/category/[slug]` | Items filtered by category |
| `/item/[id]` | Item detail. **Conditional UX**: product → "Add to Cart" / service → "Request Quote" |
| `/cart` | Cart summary (products only), proceed to checkout |
| `/checkout` | COD form: name, phone, address, order summary → `POST /orders` with `order_type: 'purchase'` |
| `/quote` | Service request form: name, phone, location, notes → `POST /orders` with `order_type: 'service_request'` |

### 5.3  Hybrid catalog UX

```
if (item.type === 'product') → show price, size/color selectors (from meta_data), "Add to Cart"
if (item.type === 'service')  → show specs (from meta_data), "Request a Quote/Visit" → opens /quote pre-filled
```

---

## Phase 6 — Dynamic Theming Engine

### 6.1  How it works

1. **Root layout** (`layout.tsx`) fetches `GET /settings` on every request (Server Component).
2. Parses `theme_config` JSON → extracts `primary_color`, `secondary_color`, `layout_style`.
3. Injects CSS variables into the `<html>` tag via `style` attribute:
   ```html
   <html style="--color-primary: #3b82f6; --color-secondary: #10b981;">
   ```
4. `globals.css` maps Tailwind tokens to these CSS variables:
   ```css
   @theme {
     --color-primary: var(--color-primary);
     --color-secondary: var(--color-secondary);
   }
   ```
5. All components use `bg-primary`, `text-secondary`, etc.

### 6.2  Layout styles

`layout_style` controls high-level structural variations:
- `modern` — full-width hero, card-based grid
- `classic` — sidebar navigation, traditional list layout
- `minimal` — centered content, large whitespace

Implemented via conditional classes or a layout-switching component.

---

## Phase 7 — Webhooks & Automation

| Feature | Implementation |
|---------|---------------|
| Configurable URL | Stored in `store_settings.webhook_url`, editable from Admin Settings |
| Trigger events | `order.created`, `lead.created` (service requests) |
| Payload format | `{ event, timestamp, data: { order } }` |
| Delivery | `ctx.executionCtx.waitUntil(fetch(...))` — non-blocking |
| WhatsApp integration | Store owner connects webhook to n8n/Make.com → sends WhatsApp via a gateway (no Meta API needed) |

---

## Phase 8 — Cloudflare R2 Integration

| Concern | Approach |
|---------|----------|
| Upload route | `POST /admin/upload` accepts `multipart/form-data`, writes to R2 |
| Public access | Enable R2 public bucket or use a Worker route to serve images |
| URL format | `https://<custom-domain>/cdn/<key>` or R2 public URL |
| Used for | Product images, store logo, category banners |
| Cleanup | Optional: delete orphaned images when items are deleted |

---

## Phase 9 — Deployment & White-Label Cloning

### 9.1  Deployment

| Layer | Platform | Command |
|-------|----------|---------|
| API | Cloudflare Workers | `wrangler deploy` |
| Database | Cloudflare D1 | `wrangler d1 execute <DB> --file schema.sql` |
| Storage | Cloudflare R2 | `wrangler r2 bucket create <name>` |
| Frontend | Vercel | Connect Git repo → auto-deploy |

### 9.2  White-label cloning process

To onboard a new client:
1. Fork/clone the repository.
2. Create new D1 database + R2 bucket via Wrangler.
3. Update `wrangler.toml` with new bindings.
4. Deploy the Worker.
5. Set `NEXT_PUBLIC_API_URL` in Vercel env vars → deploy.
6. Admin logs in → configures store name, colors, logo, webhook.
7. The storefront is immediately branded.

---

## User Review Required

> [!IMPORTANT]
> **Tailwind CSS version**: The plan assumes Tailwind CSS v4 (uses `@theme` directive). If you prefer v3, the theming approach changes slightly (uses `tailwind.config.ts` `extend.colors` instead). Please confirm.

> [!IMPORTANT]
> **Auth strategy**: The plan uses simple JWT auth for the admin panel. For production you may want to add refresh tokens or consider a service like Clerk/Auth.js. Is basic JWT sufficient for now?

> [!IMPORTANT]
> **Monorepo vs. separate repos**: The plan puts both `api/` and `web/` in the same repo for simplicity. Would you prefer separate repositories?

> [!WARNING]
> **Password hashing**: Cloudflare Workers don't natively support `bcrypt`. The plan will use the Web Crypto API (`PBKDF2` or `Argon2` via a Wasm module) for password hashing instead. Is that acceptable?

---

## Verification Plan

### Automated Tests

1. **API route tests** — Use `wrangler dev` + REST client (or Hono's built-in test helper with `vitest`):
   - `npx vitest run` in `api/` to test each route handler with mocked D1 bindings.
   - Covers: auth login, CRUD for items/categories/orders/settings, webhook dispatch.

2. **Frontend build check** — Verify no build errors:
   ```bash
   cd web && npm run build
   ```

### Manual Verification

1. **Storefront flow**: Open the Vercel preview URL → browse catalog → add a product to cart → complete COD checkout → verify order appears in admin panel.
2. **Service request flow**: Click "Request a Quote" on a service item → fill form → verify the lead appears in admin orders filtered by `service_request`.
3. **Theming**: In admin settings, change `primary_color` → reload the storefront → confirm the color updates globally.
4. **Webhook**: Set a webhook URL (e.g., webhook.site) in admin settings → place an order → verify the webhook receives the payload.
5. **Image upload**: Upload an image via admin → confirm it appears on the item detail page in the storefront.

> [!NOTE]
> Since this is a greenfield project, there are no existing tests. The verification plan will be refined as each phase is implemented.

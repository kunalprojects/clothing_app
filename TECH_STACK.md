# VIBE Fashion — Tech Stack & Configuration Reference

Quick reference for every tool, service, and config location in this project.
Update this file whenever you add or swap something.

---

## Runtime & Framework

| Tool | Version | Purpose |
|---|---|---|
| **Node.js** | 20.x | JavaScript runtime (required locally and on Vercel) |
| **Next.js** | 16.4.6 | Full-stack React framework — App Router, API routes, SSR |
| **React** | 19.3.0 | UI library |
| **TypeScript** | 5.x | Type safety across the entire codebase |

---

## Database — Supabase (PostgreSQL)

| Item | Value |
|---|---|
| **Provider** | Supabase (hosted PostgreSQL) |
| **Project URL** | `https://rpakjymyyvcdwrhtxnka.supabase.co` |
| **Dashboard** | https://supabase.com/dashboard/project/rpakjymyyvcdwrhtxnka |
| **Tables** | `products`, `orders`, `customers` |
| **Storage bucket** | `product-images` (public) — stores uploaded product photos |
| **RLS** | Disabled (demo mode) — enable per-table policies before going public |

### Where credentials live
- **Local:** `.env.local` → `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Production:** Vercel dashboard → Settings → Environment Variables

### Where DB is used in code
| File | What it does |
|---|---|
| `lib/supabase.ts` | Browser client (anon key) — used in components |
| `lib/supabase-admin.ts` | Server client (service role key) — used only in API routes |
| `app/api/products/route.ts` | CRUD for products table |
| `app/api/orders/route.ts` | CRUD for orders table |
| `app/api/customers/route.ts` | Read customers table |
| `app/api/upload-image/route.ts` | Upload to `product-images` storage bucket |
| `supabase-setup.sql` | One-time setup SQL — run in Supabase SQL Editor to create tables + seed products |

### To re-create the database from scratch
1. Go to Supabase dashboard → SQL Editor
2. Paste contents of `supabase-setup.sql` and run it
3. Tables + 12 seed products will be created

---

## Email — Resend

| Item | Value |
|---|---|
| **Provider** | Resend (transactional email) |
| **Free tier** | 100 emails/day, send only to verified email until domain is added |
| **Dashboard** | https://resend.com |
| **Verified email** | `kunald4412@gmail.com` (Resend account owner) |
| **From address** | `VIBE Fashion <onboarding@resend.dev>` (default until custom domain) |

### Where credentials live
- **Local:** `.env.local` → `RESEND_API_KEY`, `RESEND_VERIFIED_EMAIL`
- **Production:** Vercel dashboard → Settings → Environment Variables

### Where email is used in code
| File | What it does |
|---|---|
| `app/api/send-email/route.ts` | Builds and sends the HTML order confirmation email |
| `app/api/orders/route.ts` | Calls `/api/send-email` after every successful order (non-blocking) |

### To send emails to any customer (not just your own Gmail)
1. Go to https://resend.com/domains → Add your domain → verify DNS records
2. Remove `RESEND_VERIFIED_EMAIL` from `.env.local` and Vercel env vars
3. Change `from` in `app/api/send-email/route.ts` to `VIBE Fashion <orders@yourdomain.com>`

---

## File Storage — Supabase Storage

| Item | Value |
|---|---|
| **Provider** | Supabase Storage (S3-compatible) |
| **Bucket** | `product-images` |
| **Access** | Public — images are served via CDN |
| **Max file size** | 5 MB |
| **Accepted types** | PNG, JPG, WEBP |

### Where it is used
- `app/api/upload-image/route.ts` — handles file upload from admin panel
- Admin → Manage Products → Add New Product → image upload

---

## Deployment — Vercel

| Item | Value |
|---|---|
| **Provider** | Vercel |
| **Live URL** | https://clothing-brand-demo-nine.vercel.app |
| **Dashboard** | https://vercel.com/kunal-1034/clothing-brand-demo |
| **Project ID** | `prj_RdXizk3PRbRrVW0643rz5mr0l0C2` |
| **Org ID** | `team_BXJPsdumQq4tKwkHgbwaZNmS` |
| **Git branch** | `main` — every push auto-deploys |
| **Build command** | `next build` (runs automatically) |
| **Config file** | `.vercel/project.json` |

### Environment variables to set on Vercel
| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `RESEND_API_KEY` | Resend API key for sending emails |
| `RESEND_VERIFIED_EMAIL` | Email to receive confirmations (remove after domain verify) |

### Manual redeploy (if auto-deploy is stuck)
```bash
npx vercel --prod
```
Run from the project root — deploys the current local code directly to production.

---

## State Management — Zustand

| Item | Value |
|---|---|
| **Library** | Zustand 5.x |
| **File** | `lib/store.ts` |
| **Persisted to** | `localStorage` (cart + wishlist survive page refresh) |
| **What it stores** | Cart items, wishlist, product list (fetched from DB on load) |

---

## Styling — Tailwind CSS

| Item | Value |
|---|---|
| **Version** | Tailwind CSS 4.3.3 |
| **Config** | No `tailwind.config.js` needed — v4 uses CSS-first config |
| **Global styles** | `app/globals.css` |
| **Turbopack loader** | `@tailwindcss/turbopack` (configured in `next.config.ts`) |

---

## UI Libraries

| Library | Version | Used for |
|---|---|---|
| **Lucide React** | 1.74.0 | All icons throughout the app |
| **React Hot Toast** | 2.6.1 | Toast notifications (add to cart, errors, success) |
| **Framer Motion** | 14.14.0 | Animation library (installed, ready to use) |

---

## Source Code

| Item | Value |
|---|---|
| **Repository** | https://github.com/kunalprojects/clothing_app |
| **Branch** | `main` |
| **Clone** | `git clone https://github.com/kunalprojects/clothing_app.git` |

---

## Key File Locations

```
clothing-brand-demo/
│
├── app/                        # All pages and API routes
│   ├── page.tsx                # Homepage
│   ├── shop/page.tsx           # Shop All page
│   ├── product/[id]/page.tsx   # Product detail page
│   ├── checkout/page.tsx       # Checkout + order placement
│   ├── admin/
│   │   ├── login/page.tsx      # Admin login (user: administrator / pass: admin@123)
│   │   ├── page.tsx            # Admin dashboard
│   │   ├── orders/page.tsx     # Order management (status + delivery date)
│   │   ├── products/page.tsx   # Product management (add/edit/delete)
│   │   └── customers/page.tsx  # Customer list
│   └── api/
│       ├── orders/route.ts     # Order API — POST creates order + sends email
│       ├── products/route.ts   # Products API — full CRUD
│       ├── customers/route.ts  # Customers API — read
│       ├── send-email/route.ts # Email API — sends confirmation via Resend
│       └── upload-image/route.ts # Image upload to Supabase Storage
│
├── components/
│   ├── Header.tsx              # Navigation bar + cart + wishlist counters
│   ├── Footer.tsx              # Footer links
│   ├── CartDrawer.tsx          # Slide-out cart
│   ├── ProductCard.tsx         # Product card with size picker + Buy Now
│   ├── AdminAuthCheck.tsx      # Protects admin pages
│   └── SearchModal.tsx         # Search overlay
│
├── lib/
│   ├── store.ts                # Zustand store — cart, wishlist, products
│   ├── data.ts                 # Static fallback data (reviews, FAQs, collections)
│   ├── local-db.ts             # In-memory fallback when Supabase is unreachable
│   ├── supabase.ts             # Supabase browser client
│   ├── supabase-admin.ts       # Supabase server client (service role)
│   ├── useProducts.ts          # Hook to load products from DB into store
│   └── utils.ts                # formatPrice, cn (classname merger)
│
├── .env.local                  # Local environment variables (never commit)
├── next.config.ts              # Next.js config (image domains, Turbopack)
├── supabase-setup.sql          # Run once to create DB tables + seed products
└── TECH_STACK.md               # This file
```

---

## Admin Panel Access

| Item | Value |
|---|---|
| **URL** | `/admin/login` |
| **Username** | `administrator` |
| **Password** | `admin@123` |

> Change these in `app/admin/login/page.tsx` before sharing with anyone.

---

## Common Tasks

### Add a new product
Admin panel → Manage Products → Add New Product → upload image, fill details → Save

### Change delivery days (currently 7)
Open `app/api/orders/route.ts` → change `const DELIVERY_DAYS = 7`

### Change cashback percentage (currently 5%)
Open `app/api/orders/route.ts` → change `* 0.05` to your percentage

### Change free shipping threshold (currently ₹1,999)
Open `app/checkout/page.tsx` → change `subtotal > 1999`

### Add a new page
Create `app/your-page/page.tsx` — Next.js App Router picks it up automatically at `/your-page`

### Add a new API route
Create `app/api/your-route/route.ts` — export `GET`, `POST`, `PATCH`, or `DELETE` functions

# LuSnazzy Fashion House — Online Boutique

A full-stack e-commerce system for LuSnazzy Fashion House, a Kachin traditional fashion house from Kachin State, Myanmar. Handwoven ceremonial textiles, silverwork and traditional dress — sold with an elegant, performant storefront and a complete admin back office.

![stack](https://img.shields.io/badge/Next.js-15-black) ![db](https://img.shields.io/badge/PostgreSQL-18-blue) ![orm](https://img.shields.io/badge/Prisma-6-2D3748)

---

## Highlights

- **Trilingual storefront** — English / Burmese (မြန်မာ) / Jinghpaw (Kachin). Every UI label is **stored in the database and editable from the admin panel** — no code changes to retranslate.
- **Elegant, lightweight motion** — Framer Motion reveal/stagger/parallax, all on `transform`/`opacity`, fully honouring `prefers-reduced-motion`. Self-contained SVG artwork (Kachin geometric motifs) means imagery loads instantly on any device, even offline.
- **Manual-payment commerce** built for Myanmar — **Cash on Delivery** + **Bank transfer with receipt upload** (KBZ / AYA / KBZPay / Wave). Server-authoritative pricing.
- **Complete admin console** — dashboard, order management (with receipt viewer + status flow), product CRUD with image upload, live translation editor, store settings & payment accounts.
- Responsive at 375 / 768 / 1024 / 1440 px, accessible (focus states, labels, alt text, 44px touch targets).

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, RSC, Server Actions) + TypeScript |
| Styling | Tailwind CSS · Framer Motion |
| Database | PostgreSQL 18 + Prisma ORM |
| Auth | Session cookie (JWT via `jose`) + bcrypt |
| Fonts | Cormorant (display) · Montserrat (body) · Noto Sans Myanmar |

## Design language

Drawn from Kachin ceremonial dress: deep **crimson** wool, **obsidian** black, hand-worked **silver** ornaments and **gold** thread on ivory. Tokens live in `tailwind.config.ts`.

---

## Getting started

### Prerequisites
- Node 20+ and npm
- Docker Desktop (for the bundled PostgreSQL), **or** an existing PostgreSQL — set `DATABASE_URL` accordingly.

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL (Docker, maps host port 5433 to avoid clashing with a local PG on 5432)
docker compose up -d

# 3. Create schema + seed catalog, translations, admin user
npx prisma db push
npm run db:seed

# 4. Run
npm run dev
```

Open **http://localhost:3000** — it redirects to `/en`. Switch languages from the navbar.

### Admin

Visit **http://localhost:3000/admin**

```
Owner:    admin@kachinheritage.com  / KachinAdmin#2026
Manager:  manager@kachinheritage.com / KachinManager#2026
Staff:    staff@kachinheritage.com   / KachinStaff#2026
```

> **These are local development logins only.** The Manager and Staff accounts are
> never seeded when `NODE_ENV=production`, and the production seed refuses to run
> unless you supply an `ADMIN_PASSWORD` of 12+ characters. Credentials are never
> displayed in the UI.

Roles: **Owner** — everything · **Manager** — orders, products, categories,
translations · **Staff** — orders only.

## Deploying

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for the DigitalOcean droplet runbook
(Docker Compose + PostgreSQL + Caddy with automatic HTTPS).

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build (`prisma generate` + `next build`) |
| `npm run db:seed` | Seed database |
| `npm run db:reset` | Drop, re-push schema and reseed |
| `node scripts/generate-images.mjs` | Regenerate SVG product/category/hero artwork |

## Project structure

```
src/
  app/
    [locale]/            Storefront (home, shop, product, cart, checkout, about, contact)
    admin/               Admin console (login + (panel) route group)
    api/orders/          Order submission endpoint
  components/
    storefront/          Navbar, hero, product cards, cart drawer, checkout…
    admin/               Sidebar, tables, forms, status controls
    providers/           i18n + cart context
    motion.tsx           Reveal / Stagger / FadeIn primitives
  lib/
    i18n/                DB-backed translations + locale config
    prisma.ts catalog.ts settings.ts auth.ts uploads.ts money.ts
prisma/
  schema.prisma  seed.ts
```

## How things work

- **i18n** — `DEFAULT_TRANSLATIONS` (`src/lib/i18n/dictionary.ts`) seeds the `Translation` table for all three locales. At runtime, DB values overlay the defaults (`getMessages`), so admin edits go live immediately. Product/category content is localised via per-locale columns (`name`, `nameMy`, `nameKac`).
- **Orders** — the checkout posts `multipart/form-data` (cart + optional receipt). `POST /api/orders` re-prices every line **from the database**, computes shipping, saves the receipt via the swappable `saveUpload()` interface, then writes the order and decrements stock in a transaction.
- **Auth** — admin sign-in mints an HS256 JWT stored in an httpOnly cookie; the `(panel)` layout guards every admin page.

## Production notes

- Set a strong `AUTH_SECRET` and real `DATABASE_URL`.
- Swap `src/lib/uploads.ts` for S3/R2 (interface is isolated).
- Uploads currently write to `public/uploads` (gitignored).

# Christopher Lamera — Developer Portfolio & CMS

Live Site: https://kweyl-portfolio.me

Interactive single-page developer portfolio and admin CMS built with React 19, Vite 8, Tailwind CSS, Framer Motion, and Supabase, deployed on Vercel.

## Architecture & Key Features

- **Code-Split Routing (`src/App.jsx`):** Public portfolio SPA (`/`) and Admin Dashboard (`/admin`) are lazy-loaded via `React.lazy` and `Suspense`, with manual vendor chunk splitting configured in `vite.config.js`.
- **Supabase Backend & Admin-Scoped RLS (`scripts/supabase-setup.sql`):** Stores `projects`, `certificates`, `config`, and storage assets in `portfolio-assets`. Public reads are open for portfolio rendering, while `INSERT`, `UPDATE`, and `DELETE` policies are restricted to the authenticated admin email.
- **Interactive Portfolio & Resume Viewer:** Features `ProjectsShowcase` (live demo / GitHub links, gallery image preloading, admin ordering/CRUD), `CertificatesCarousel`, a client-side PDF resume viewer (`pdfjs-dist`), and a procedural celestial canvas background (`StellarBackground`).
- **Production Security Headers (`vercel.json`):** Enforces `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`, alongside SPA history rewrites.

## Project Structure

```text
.
├── index.html                  # App shell, metadata, OpenGraph & font imports
├── vercel.json                 # SPA rewrites and HTTP security headers
├── vite.config.js              # Vite config & manual vendor chunk splitting
├── .env.example                # Required environment variable keys
├── scripts/
│   └── supabase-setup.sql      # Schema, admin RLS policies & initial seed data
├── public/                     # Static assets and project screenshots
└── src/
    ├── App.jsx                 # Root router (/ and /admin) & context providers
    ├── main.jsx                # React entrypoint
    ├── supabase.js             # Supabase client initialization
    ├── components/             # UI sections, overlays, media & admin controls
    ├── context/                # ThemeContext, MainframeContext, DataLoaderContext
    ├── pages/                  # AdminDashboard and page-level containers
    ├── sections/               # Portfolio SPA section wrappers
    └── utils/                  # Asset/URL helpers and resume PDF utilities
```

## Local Development

```bash
git clone https://github.com/Qualestrom/kweyl_portfolio.git
cd kweyl_portfolio
npm install
cp .env.example .env
npm run dev
```

Available scripts:

- `npm run dev` — Start the Vite development server.
- `npm run build` — Build the production bundle into `dist/`.
- `npm run preview` — Preview the production build locally.
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`).
- `npm test` — Run Vitest unit tests.

## Environment Variables

Configure these keys in `.env` (or in your Vercel project settings):

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL (`Project Settings -> API`). |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase public `anon` key. |

## Supabase Setup

1. Create a Supabase project and storage bucket (`portfolio-assets`).
2. Review `scripts/supabase-setup.sql` and verify the admin email in the `INSERT`/`UPDATE`/`DELETE` RLS policies matches your Supabase Auth admin account.
3. Run `scripts/supabase-setup.sql` in **Supabase Dashboard -> SQL Editor**.

## Deployment

Deployed on Vercel (`https://kweyl-portfolio.me`). All client-side routes rewrite to `/` and every response includes the security headers defined in `vercel.json`.

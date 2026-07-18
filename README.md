# Savr

Savr is an AI menu concierge for restaurants. Guests scan a QR code at their
table and ask the menu anything, by text or by photo; restaurants own their menu
and read back anonymized signal on what guests wanted. This build is a **real
product**, not a static demo: a React frontend on top of **Supabase**
(Postgres + Auth + Storage + Realtime) and **Google Gemini**, reached through
**Supabase Edge Functions**.

Open it, sign in, own the seed restaurant in the Hub, edit its live menu,
publish a QR, scan it as a guest, chat, snap a photo of any menu to screen it
against your taste profile, and watch that conversation come back as anonymized
telemetry in the Hub.

## The four surfaces

- **`/`** — the marketing landing page. The hero chat shows a static teaser and
  becomes a live Gemini-backed chat the moment a visitor types.
- **`/hub`** — the Restaurant Hub: real sign-in (email/password or Google), claim
  and edit the live menu, auto-ingest a pasted or photographed menu with AI,
  publish a scannable QR, and read anonymized guest telemetry (live).
- **`/guest`** — the Guest Space: build a taste profile that syncs to your
  account, snap a photo of a menu/label/bill to screen it against that profile
  (real multimodal AI), and chat with a companion grounded in your profile plus
  the live menu.
- **`/m/:slug`** — the live QR menu: what a guest sees the instant they scan a
  table's code, the real menu plus a grounded chat window.

## Architecture

```
Static React SPA (Vite → GitHub Pages)
  ├─ supabase-js ─────▶ Supabase: Auth · Postgres (RLS) · Storage · Realtime
  └─ fetch/invoke ────▶ Supabase Edge Functions (Deno) ──▶ Google Gemini
```

- **`src/lib/supabase`** — the browser Supabase client, an `AuthProvider`
  (email/password + Google OAuth), and the data hooks (`useRestaurant`,
  `useTasteProfile`, `useTelemetry`) that read/write Postgres under Row Level
  Security and stay live via Realtime.
- **`src/lib/api`** — a typed client over the Edge Functions: `chat`,
  `companion` (multimodal), `parseMenu`, `fetchMenu` (paginated + metrics), and
  `logSession`.
- **`supabase/functions`** — the Deno Edge Functions. They call the Gemini REST
  API directly (the key is a server-side secret, never shipped to the browser),
  and `summarize-session` writes anonymized, PII-scrubbed telemetry with the
  service-role key so guests can never tamper with it.
- **`supabase/migrations`** — the Postgres schema, RLS policies, the signup
  trigger, the public `menu-images` Storage bucket, and the seed data (Bella
  Cucina Bistro's menu + demo telemetry).
- **React + React Router** on top, styled as a glassmorphic design system
  (`index.css` utilities, Tailwind v4 tokens from `site.config.ts`).

## Data model (Postgres, all under RLS)

| Table | Purpose | Access |
| --- | --- | --- |
| `profiles` | display name, created on signup by trigger | owner |
| `taste_profiles` | a user's diets, likes, allergies | owner only |
| `restaurants` | slug, name, owner | public read; owner write; unclaimed can be claimed |
| `menu_items` | the menu | public read; owner write |
| `chat_sessions` | anonymized telemetry | owner read; written only by the service-role edge fn |

## Setup

Prerequisites: Node 20+, a Supabase project, a Google Gemini API key. The
Supabase CLI (`supabase`) if you want a local stack.

1. **Create the database.** With a cloud project: `supabase link --project-ref
   <ref>` then `supabase db push` (applies the migrations + seed). Locally:
   `supabase start` then `supabase db reset`.
2. **Deploy the functions.** `supabase functions deploy` (deploys all five).
3. **Set the AI secret.** `supabase secrets set GEMINI_API_KEY=<your-key>`
   (optionally `GEMINI_MODEL=gemini-2.5-flash`, the default).
4. **Enable auth providers.** In the Supabase dashboard → Authentication:
   enable Email, and add Google (client id/secret + redirect URL
   `<your-site>/hub`).
5. **Storage.** The `menu-images` public bucket is created by the migration; no
   action needed.
6. **Frontend env.** `cp .env.example .env.local` and fill
   `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (from the project's API
   settings, or `supabase status` locally).
7. **Own the seed restaurant.** Sign in at `/hub` and click "Claim this
   restaurant" to manage Bella Cucina Bistro.

## Run it

```bash
npm install
npm run dev        # local dev server (needs .env.local)
npm run build      # type-check + build to dist/ + generate the SEO bundle
npm run preview    # serve the production build locally
npm test           # unit/component test suite
```

## Deploy

`.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on
every push to `main`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as
repository secrets so the build injects them. The base path derives from the
repo name; the full URL lives only in `site.config.ts`.

## Where things live

| Path | What it is |
| --- | --- |
| `site.config.ts` | Single source of truth: name, URL, taglines, contact, theme colors. |
| `supabase/migrations/` | Schema, RLS, signup trigger, Storage bucket, seed data. |
| `supabase/functions/` | Deno Edge Functions: `menu`, `chat`, `companion`, `menu-parse`, `summarize-session`, plus `_shared` (CORS + Gemini). |
| `src/lib/supabase/` | Browser client, `AuthProvider`, data hooks, Storage upload. |
| `src/lib/api/` | Typed client for the Edge Functions. |
| `src/lib/types.ts` | Shared domain types. |
| `src/components/` | Shared design-system primitives. |
| `src/features/` | The interactive modules per surface (auth panel, Hub editor/ingest/QR/telemetry, Guest profile/scan, shared chat). |
| `src/sections/` | One component per landing-page section. |
| `src/routes/` | The four routed pages. |
| `src/content/` | Landing copy and the seed restaurant identifiers. |
| `scripts/generate-seo.mjs` | Writes sitemap, robots, og image, favicons, manifest, 404 fallback. |

## Credit

Built with care by [JJ Site Design](https://jjsites.com).

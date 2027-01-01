# Posekali

An online photobooth that runs in the browser. Take photos with your camera or upload them, pick a style, edit the strip, and download a print-ready PNG or JPEG.

The product spec is in [CLAUDE.md](CLAUDE.md). The brand name is set in `src/config/site.ts`.

## Run it

Needs Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests |
| `npm run lint` / `npm run typecheck` | Static checks |

The camera works on `localhost` and on `https` addresses. Browsers block it on plain `http`, which includes opening the dev server from a phone by IP address.

## Turn on accounts (optional)

Without these settings the whole photobooth works in guest mode, and the login pages say that accounts are off.

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local`. Fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from **Project Settings > API Keys**. Never use the secret key here.
3. Set `SITE_URL` to the site's public address.
4. In Supabase, under **Authentication > URL Configuration**, set the Site URL to the same address and add `<SITE_URL>/auth/callback` to the redirect URLs. In development that is `http://localhost:3000/auth/callback`.

Email links use Supabase's default templates and must be opened in the browser that requested them. To allow any device, point the templates at `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup&next=/dashboard` (and `type=recovery&next=/reset-password` for resets).

Supabase enforces the rate limits on login and email. Review them under **Authentication > Rate Limits** before launch, and set up your own SMTP provider, because the built-in one is for testing only.

## How it fits together

```
src/
  app/                 Routes
  components/          Header, footer, and UI primitives (shadcn/ui pattern on Radix)
  config/site.ts       Brand name
  features/
    photobooth/        Styles, layouts, papers, decorations, filters, and the renderer
    studio/            Draft state, editor, crop, and download
    camera/            MediaStream handling, countdown session, and viewfinder
    upload/            File validation and the upload screen
    auth/              Server actions, session, and forms
    marketing/         Landing page sections
  lib/supabase/        Server client and cookie settings
  proxy.ts             Session refresh
```

- **One renderer.** `renderStrip()` in `features/photobooth/render.ts` draws every preview, template, and download, so a preview can't differ from the file. Coordinates are print pixels at 300 dpi.
- **Objects are data.** Stickers and text are entries in `design.items`, and their order is the layer order. The canvas draws them; `item-layer.tsx` only adds transparent handles on top for dragging and keys. That is why there is no canvas library.
- **Undo keeps snapshots.** Every edit in `studio/store.ts` goes through `change()`, which records the design and the photo list. A drag or a slide is one step. History lasts while the editor is open.
- **A design is plain JSON** (`Design` in `styles.ts`), separate from the photos. Frames only fill in its values, which is how styles can be mixed, shared as links, and later saved as a database row.
- **Guest photos stay local.** The draft lives in IndexedDB. Uploads are re-encoded in the browser, which also strips location metadata. Nothing is sent to a server.
- **Supabase is server-only.** Login runs in server actions, and the session is in httpOnly cookies that page scripts can't read. `proxy.ts` only refreshes the session; access is checked next to the data with `requireUser()`.
- **Filters are pixel maths**, not `ctx.filter`, because Safari doesn't support it.
- **Visited pages stay mounted but hidden** (Next.js Cache Components). Effects are cleaned up, but state is kept, so a screen that owns hardware or timers must reset its state in cleanup. See `use-camera.ts`.

## Status

| Phase | State |
| --- | --- |
| 1. Setup, design system, landing, auth, dashboard | Done |
| 2. Camera, upload, capture flow, layouts | Done |
| 3. Editor | Done. Frames, paper, filters, brightness, contrast, saturation, temperature, borders, movable stickers and text with layers, caption, date, crop, rotate, flip, undo, redo, and reset |
| 4. Export and saving | PNG and JPEG download at 300 or 600 dpi works. To do: two-up print sheet, `/projects`, and saving to Supabase |
| 5. Extras, performance, deployment | To do |

# Posekali

An online photobooth that runs in the browser. Take photos with your camera or upload them, pick a style, edit the strip, and download a print-ready PNG or JPEG. Anyone can take photos and edit. Downloading, sharing, and saving need a free account.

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

Without these settings nobody can log in, so everyone can download and use the share button. The login pages say that accounts are off, and the editor has no Save button or QR codes.

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local`. Fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from **Project Settings > API Keys**. Never use the secret key here.
3. Set `SITE_URL` to the site's public address.
4. In Supabase, under **Authentication > URL Configuration**, set the Site URL to the same address and add `<SITE_URL>/auth/callback` to the redirect URLs. In development that is `http://localhost:3000/auth/callback`.
5. In Supabase, open **SQL Editor**, paste [the migration](supabase/migrations/20270101000000_projects.sql), and run it. It creates the tables for projects and short links, a private storage bucket, the rules that keep each account's files to itself, and the functions behind account deletion and the daily cleanup. Run it again after every update of that file; your data stays.

On a host such as Vercel, put the same values in the project's environment variables, then redeploy. `vercel.json` makes Vercel call `/api/cleanup` once a day. Elsewhere, schedule that request yourself.

The privacy policy and terms are in `src/features/legal/content.ts`. They describe what the code does, and no lawyer has checked them. Set `CONTACT_EMAIL` to show an address for questions, and update `LEGAL_DATE` when you change the texts.

Email links use Supabase's default templates and must be opened in the browser that requested them. To allow any device, point the templates at `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup&next=/dashboard` (and `type=recovery&next=/reset-password` for resets).

Supabase enforces the rate limits on login and email. Review them under **Authentication > Rate Limits** before launch. New people can't download until they can log in, so either set up your own SMTP provider (the built-in one only sends to your own team) or turn off **Confirm email** under **Authentication > Sign In / Providers > Email**.

## How it fits together

```
src/
  app/[lang]/          Pages, built once per language
  app/api, app/auth    Endpoints without a language
  i18n/                Indonesian text, and the hooks that pick a language
  components/          Header, footer, and UI primitives (shadcn/ui pattern on Radix)
  config/site.ts       Brand name
  features/
    photobooth/        Styles, layouts, papers, decorations, filters, and the renderer
    studio/            Draft state, editor, crop, and download
    camera/            MediaStream handling, countdown session, and viewfinder
    upload/            File validation and the upload screen
    projects/          Saving to an account: schemas, server actions, and the project list
    share/             QR codes and short links
    auth/              Server actions, session, and forms
    marketing/         Landing page sections
    legal/             Privacy policy and terms, in both languages
  lib/supabase/        Server client and cookie settings
  proxy.ts             Language choice and session refresh
supabase/migrations/   Database table, storage bucket, and access rules
```

- **One renderer.** `renderStrip()` in `features/photobooth/render.ts` draws every preview, template, and download, so a preview can't differ from the file. Coordinates are print pixels at 300 dpi.
- **Objects are data.** Stickers and text are entries in `design.items`, and their order is the layer order. The canvas draws them; `item-layer.tsx` only adds transparent handles on top for dragging and keys. That is why there is no canvas library.
- **Undo keeps snapshots.** Every edit in `studio/store.ts` goes through `change()`, which records the design and the photo list. A drag or a slide is one step. History lasts while the editor is open.
- **A design is plain JSON** (`Design` in `styles.ts`), separate from the photos. Frames only fill in its values, which is how styles can be mixed, shared as links, and saved as a database row.
- **Photos stay local until someone saves.** The draft lives in IndexedDB. Uploads are re-encoded in the browser, which also strips location metadata. Photos are only sent when a signed-in person presses Save or makes a QR code.
- **A save can't break the last one.** Files never change once stored; an edited photo gets a new id. `startSave` says which files are missing, the browser sends them one at a time, and `finishSave` switches the project over and deletes unused files. The last save wins if two devices edit the same project.
- **QR codes upload one picture.** Making a code stores the finished strip, never the original photos, for 7 days. `/s/[id]` looks up the short link and redirects to the file; visitors can open a link they know but can't list any. The Share button hands the picture to the phone's own share sheet and uploads nothing.
- **Downloading needs an account.** `download-slot.tsx` checks the session on the server and shows either the download options or a login prompt. The picture is made in the browser, so this is a prompt and not protection: a screenshot or someone who knows the developer tools gets around it. Login and registration return to the strip through `?next=`.
- **Cleanup needs no secret.** `/api/cleanup` deletes strips whose link has ended. It has no account: the database lets anyone delete those files, and only those, through a policy that applies to delete requests alone. Calling it more often does no harm.
- **Deleting an account** asks for the password, removes the files through the Storage API, then calls `delete_account()`, which refuses to run while files are left.
- **Saved frames live in the browser.** `own-frames.ts` keeps a look with its stickers and text, never photos or the caption, in `localStorage` (up to 20). A strip copies the look, so deleting a frame changes no strip. Objects from a frame have ids starting with `frame-`, which lets another frame replace them without touching objects the person added.
- **Brand files.** `brand/` holds the logo for use elsewhere. The site draws it in `components/logo.tsx` and `app/icon.svg`. Link previews use `public/link-preview.jpg`, which is in Indonesian because the apps that fetch it always get the main language.
- **Indonesian first, English in Settings.** Components write English and wrap it in `t()`; `src/i18n/id.ts` maps each text to Indonesian. A text without a translation fails the type check. `proxy.ts` reads the `lang` cookie and serves `app/[lang]` behind the same address, so links work in either language.
- **Row level security is the boundary.** The server uses the signed-in person's own permissions, never the secret key. Requests for photos go through `/api/projects/[id]/files/[file]`, which takes the folder from the session, not the address.
- **Supabase is server-only.** Login runs in server actions, and the session is in httpOnly cookies that page scripts can't read. `proxy.ts` only refreshes the session; access is checked next to the data with `requireUser()`.
- **Filters are pixel maths**, not `ctx.filter`, because Safari doesn't support it.
- **Visited pages stay mounted but hidden** (Next.js Cache Components). Effects are cleaned up, but state is kept, so a screen that owns hardware or timers must reset its state in cleanup. See `use-camera.ts`. For the same reason, a link inside a dialog has to close it.

## Status

| Phase | State |
| --- | --- |
| 1. Setup, design system, landing, auth, dashboard | Done |
| 2. Camera, upload, capture flow, layouts | Done |
| 3. Editor | Done. Frames, paper, filters, brightness, contrast, saturation, temperature, borders, movable stickers and text with layers, caption, date, crop, rotate, flip, undo, redo, and reset |
| 4. Export and saving | Done. PNG and JPEG at 300 or 600 dpi, two strips on a 4 × 6 in print sheet, and up to 20 saved projects per account with rename, copy, and delete |
| 5. Extras | Done: random mix, pose ideas, favorite and recent frames, frames people save themselves, full-screen preview, share sheet, and QR codes. Left: trying the site on real phones and a hosted Supabase project |

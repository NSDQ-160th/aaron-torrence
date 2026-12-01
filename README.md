# Aaron Torrence — studio site

Personal site for **Aaron Torrence**: filmmaker, photographer, builder. Not a Kairos Rejuvenation landing page. Kairos is one venture chapter.

## Local

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4321](http://127.0.0.1:4321).

`npm run build` writes the static site to `dist/`. Preview that folder with `npm run preview` at [http://127.0.0.1:4322](http://127.0.0.1:4322).

## Host

**Cloudflare Pages**, project `aaron-torrence`, live at https://aaron-torrence.pages.dev. Do not use Vercel. Do not deploy the old `public/` folder or a hand-copied site root.

Build command: `npm run build`. Output directory: `dist`.

The GitHub Action in `.github/workflows/deploy-pages.yml` runs that build and `wrangler pages deploy dist` when `main` is pushed. It needs the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

From this machine, after `npm run build`:

```bash
npx wrangler pages deploy dist --project-name aaron-torrence --branch main
```

## Docs

- `DESIGN.md` — art direction, tokens, motion, sound (this pass)
- `design/screens/` — 1440 / 390 captures (Figma equivalent)
- `design/concepts/` — WebGL hero stills, labeled concept not brand
- `PLAN.md` — IA, content TODOs, stack, pipeline, budget, risk
- `APPS.md` — required / optional / banned tools
- `DESIGN_PROMPT.md` — source brief
- `inbox/` — drop real stills, reel, company name, personal email
- `archive/kairos-profile/` — retired clinic-leaning static page

## Stack

Astro (static) · GSAP + ScrollTrigger · Lenis. The built site is plain HTML, CSS, and JS in `dist/`. No React, no WebGL stage.

The About portrait is `public/stills/aaron-portrait.jpg`. Draft work stays marked as draft.

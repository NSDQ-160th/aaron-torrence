# Aaron Torrence — studio site

Personal site for **Aaron Torrence**: filmmaker, photographer, builder. Not a Kairos Rejuvenation landing page. Kairos is one venture chapter.

## Local

From the repo root:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080). The site is the HTML, CSS, and JS at the root. There is no build step.

## Host

**Cloudflare Pages**, project `aaron-torrence`, live at https://aaron-torrence.pages.dev. Do not use Vercel.

The GitHub Action assembles a `_site` folder (the root HTML plus `public/`) and runs `wrangler pages deploy _site`. It needs the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. A push does not deploy until that action is on GitHub.

`src/` is the earlier Astro app. `npm run dev` still starts it. The pages to preview and deploy are the root HTML files.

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

Static HTML, CSS, and JS. GSAP, ScrollTrigger, and Barba.js load from a CDN. No framework and no WebGL stage.

The About portrait is `public/stills/aaron-portrait.jpg`. Project 5 is ten numbered pieces. Synopses and the career-goals paragraph live on the pages, and a single reading copy is at `/record/`. Five Kairos client films, separate from those ten, are at `/work/kairos-films/`.

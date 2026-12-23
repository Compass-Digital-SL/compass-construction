# Compass Construction

Website for a construction and engineering company concept in Sri Lanka, made as a Compass Digital portfolio showcase. *Built on precision, engineered to last.*

Static site: [Astro 6](https://astro.build), plain CSS, a little TypeScript, no client framework. It has a home page, six service pages, six project concepts, an approach page, an enquiry form and a four-step quotation request.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # writes dist/
npm run preview
```

## Check it

The browser tests use your installed Google Chrome. Build first.

```bash
npm run check     # types
npm run lint
npm test          # everything
```

`npm test` can be split and run in parallel: `node tests/run.mjs html`, `rules`, `use`, `layout 360` (also 768, 1100, 1440, 1920), `axe 1440`, `axe 390`. `use hero` runs only the interaction checks with "hero" in their name. `node tests/live.mjs` checks the published site.

## Edit the content

| What | Where |
|---|---|
| Email, phone, WhatsApp, address, social links, company profile | `src/data/site.ts` |
| Services | `src/data/services.ts` |
| Projects | `src/data/projects.ts` |
| Method, quality, engineering, materials, values | `src/data/approach.ts` |
| Team and testimonials | `src/data/people.ts` |
| Questions | `src/data/faqs.ts` |
| Image descriptions | `src/data/images.ts` |
| Form choices, file rules | `src/data/form.ts`, `src/lib/validate.js` |

A contact detail left as `null` shows as "to be added". WhatsApp, social links and the profile download only appear once they have a value.

**To add a real project**, set `concept: false` and fill in `location`, `client` and `year`. The page then stops saying "illustrative concept". Get permission before naming a client or using photographs.

## What the site does not claim

No clients, testimonials, registrations, certificates, team members, costs, dates or statistics are shown, because none were supplied. All six projects are labelled as concepts. Please keep it that way until the facts are confirmed.

## The forms

Both forms run entirely in the browser. They check the answers and prepare a summary to copy or download, and say plainly that nothing was sent. Files are listed by name and never uploaded.

To make them live, post the answers in `finish()` in `src/scripts/form.ts`, show the confirmation only after the server accepts them, check everything again on the server, allow the endpoint in the `connect-src` rule in `vercel.json`, and update the privacy page and the notices on both forms.

## Images

The building images are original. They are rendered by the small path tracer in `tools/render` and need a GPU:

```bash
node tools/render/render.mjs hero-frame --preview
node tools/render/grid.mjs      # run after changing the hero camera or the column grid
```

Photographs are CC0 stock. See [CREDITS.md](CREDITS.md). The design is described in [DESIGN.md](DESIGN.md).

## Deployment

Live at <https://compass-construction-phi.vercel.app>. The shorter `compass-construction.vercel.app` belongs to an unrelated company, so do not link to it.

Vercel builds and publishes every push to `main`. No environment variables are needed. Security headers are set in `vercel.json`. If the address changes, for example when a custom domain is added, update `site.url`, `astro.config.mjs`, `public/robots.txt`, and the address at the top of both test files.

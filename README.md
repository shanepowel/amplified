# Amplified website

Astro site. 53 pages, no database. Built files can be hosted anywhere (Vercel is the simplest).

    npm install
    npm run dev       # http://localhost:4321
    npm run build     # writes dist/

## Changing the words

Every page is made from files in `src/content`.

| To change | Edit |
|---|---|
| Homepage | `site/home.yaml` |
| How we work, How we build, About, sectors, contact details | `site/*.yaml` |
| A product | `products/<name>.md` |
| Map your AI, Shape your teams, Launch your programme | `engagements/*.md` |
| Results | `cases/*.md` |
| Articles | `articles/*.md` (the text goes under the second `---`) |

Add a product by copying a file and changing it. The store, homepage, page and sitemap update themselves. If a field is missing or a link points nowhere, the build stops and names the file.

A new product also needs:

1. a mark: two lines in `src/data/marks.json`, on a 120 x 120 grid
2. its 3D tile: `public/media/g-<file name>.webp` (900 x 900) and `g-<file name>-450.webp`
3. a drawn screen in `src/components/Screen.astro`, or a real one in `screenshot`
4. `python scripts/brand_kit.py`, then `python scripts/pictures.py`, to make its lockups, menu picture and share card

### Swapping logos and pictures

- **Logo:** change `logo` in `site/settings.yaml`. All colourways are in `public/brand`, as vectors traced from the old site's logo.
- **Pictures:** any result, article or sector can use a photo in place of its modelled scene. Add a line such as `image: /library/workshop.webp`. The old site's photos are in `public/library`. Check their licences before using them.

### Editing in a browser

Open https://amplified-site.sanity.studio (or `/admin` on the live site) and sign in to Sanity.

You can change the team, customer quotes, contact details, the opening words, product and service lines, prices and articles, and write new articles.

- **Sanity wins where a field is filled in.** Empty fields keep the words in `src/content`. So once something is in Sanity, change it there, not in the files.
- The team is exactly the people listed in Sanity, in order. The first three show on the home page.
- A new product or customer page still starts in the files, because each needs its own drawing. Sanity can't add those.
- Published changes appear the next time the site builds. See "Publishing by itself" below.
- If Sanity can't be reached, Vercel stops the build and leaves the current site up. On your own machine the build uses the files. `SANITY=off npm run build` ignores Sanity.

The connection is `src/data/sanity.ts`. The older records in the same Sanity project (`insight`, `caseStudy`, `engagement`, `siteSettings`) belong to the previous site and are not used.

**Publishing by itself:** in Vercel, open the project, then Settings, Git, Deploy Hooks. Make one for the live branch and copy its address. In Sanity, open the project, then API, Webhooks, and add that address for the `production` dataset on create, update and delete.

## Placeholders

Anything in `[[double brackets]]` is placeholder text. It is highlighted on the page so nobody mistakes it for the real thing.

    npm run placeholders     # lists every one left, with file and line

The build refuses to publish on amplified.co.uk while any are left. Previews and the demo address still build.

Product screens are drawn in `src/components/Screen.astro` with made-up data, and say so on the page. To use a real screenshot, add `screenshot: /library/name.webp` to the product. If a screen in the opening changes, retake its picture with `scripts/pictures.py`.

### The moving scenes

The 3D scenes on the home, services, about, how we build and contact pages are drawn ahead of time. After changing a service's name, length or weekly plan, run:

    PUBLIC_FILM=1 npx astro build --outDir /tmp/film-dist
    python scripts/film.py

It takes about an hour and a half without a graphics card. Until then those pages show a plain version with the new details. If it is stopped part way, add `--keep` to carry on.

To redo only the short scenes, run `python scripts/film.py clips gather` (or `row`, `queue`, `meet`). The scenes themselves are in `src/film/places.js`.

### Prices

`price` on a product or service is optional. While it is empty nothing about price shows anywhere.

### Brand kit

`/brand/` and its download are built by `scripts/brand_kit.py` from the logos, marks and colours the site already uses, so they cannot drift apart. The note inside the download is `src/content/site/brand-kit.txt`.

### Shared components

`/brand/components/` shows every shared part with its rules. The parts are in `src/components/ui`. Check there before making a new one.

`npm run theme` writes the look to `public/brand/theme` as CSS variables, W3C design tokens and a shadcn theme, so a product can load the same look. Change a colour in `scripts/theme.mjs` and in `src/styles/global.css`, then run `scripts/brand_kit.py`.

### Moving pictures

Films are in `public/film`: an `.mp4` and a `.webp` still for each. Use `<Film name="viaduct" />`. They are silent, play only while on screen, share one pause button and stay still for people who ask for less motion.

| File | Where it came from |
|---|---|
| `viaduct` | Mixkit 2088 |
| `crossing` | Mixkit 4299 |
| `roads` | Mixkit 40668 |
| `cranes` | Mixkit 4010 |
| `sector-*` | Our own 3D scenes |

Each of the four was marked "Mixkit Stock Video Free License" on 25 December 2026: free for commercial use, no credit needed. Many Mixkit clips are "Restricted" instead and can't be used here, so check the clip's own page before adding one.

### Service names

Services are named with a verb, following GOV.UK's naming guidance. The names used before December 2026 are kept as `method` and shown on each service page. Old addresses redirect in `vercel.json`.

### Search

The search box reads `/find.json`, made with the site. Words people use that the pages don't (such as "chatbot" for Answers) are listed in `src/pages/find.json.ts`.

### The platform name

`platform.name` in `site/settings.yaml` is the only place the platform is named. No page mentions EmberNest, because it may be brought under the Amplified name.

## Before launch

- Replace the placeholders. The G-Cloud 15 page needs service IDs, Cyber Essentials details and documents. Prices are left out on purpose until they are agreed.
- Add `bookingUrl` in `site/settings.yaml`.
- The contact form writes an email for the visitor to send. Connect a form service if you want it to arrive by itself.

- Confirm the 38%, 12% and Elsevier results can be published.
- Duncan to check the product descriptions and which are available.
- Simon and Duncan to agree the names and which products each piece of work leaves running (`leaves` in `engagements/*.md`).
- Check that Standards can be sold by itself. It has no product page on EmberNest.
- Trade mark check on "Amp Store".
- Confirm the two article authors in `articles/*.md`. Names are stored but not shown.
- Review the privacy policy. It was carried over from the old site and describes forms, a newsletter and analytics this site does not have.
- Redirects from the old addresses are in `vercel.json` and are temporary until launch.
- `npm run preview:pack` makes a single-page copy for sharing. It is not for the live site.

## The 3D opening

`src/scripts/hero.js` holds the camera route as a list of points. Light and shadow are baked into the pictures in `public/media`, so it runs on ordinary phones and laptops.

## The Amp Store

- Wording, the "Start from the problem" answers are in `src/content/site/store.yaml`. Put text with a comma in quotes.
- Shelf pictures are `public/media/s-<product>.webp` (800px) and `s-<product>-400.webp`. Each sits on the shelf's exact colour, so they join up without a seam.
- The shortlist is `src/scripts/store.js`. It lives in the visitor's browser; a shared link carries the list in its address.

## G-Cloud 15

The award is Lot 3 (cloud support services) only: notice 2026/S 000-070505, supplier PLWJ-2865-XRQZ. Lot 3 does not cover software, so no page may say the products can be bought through G-Cloud. When a Lot 2 award comes, update `src/content/site/public-sector.yaml` and the "Public sector" line in `src/pages/store/[id].astro`.

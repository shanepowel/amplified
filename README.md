# Amplified website

Astro site. 43 pages, no database. Built files can be hosted anywhere (Vercel is the simplest).

    npm install
    npm run dev       # http://localhost:4321
    npm run build     # writes dist/

## Changing the words

Every page is made from files in `src/content`.

| To change | Edit |
|---|---|
| Homepage | `site/home.yaml` |
| How we work, About, sectors, contact details | `site/*.yaml` |
| A product | `products/<name>.md` |
| Delivery Compass, Squad Blueprint, The Forge | `engagements/*.md` |
| Results | `cases/*.md` |
| Articles | `articles/*.md` (the text goes under the second `---`) |

Add a product by copying a file and changing it. The store, homepage, page and sitemap update themselves. If a field is missing or a link points nowhere, the build stops and names the file.

New products need two pictures: `public/media/g-<file name>.webp` (900 x 900) and `g-<file name>-450.webp`.

### Swapping logos and pictures

- **Logo:** change `logo` in `site/settings.yaml`. All colourways are in `public/brand`, as vectors traced from the old site's logo.
- **Pictures:** any result, article or sector can use a photo in place of its modelled scene. Add a line such as `image: /library/workshop.webp`. The old site's photos are in `public/library`. Check their licences before using them.

### Editing in a browser

There is an editing screen at `/admin` (Sveltia CMS). It saves to GitHub, so every change has a history and can be undone.

- Try it now: `npm run dev`, open `/admin/index.html` in Chrome, choose "Work with Local Repository".
- For the live site: connect GitHub sign-in following the Sveltia CMS documentation. Not set up yet.

## Placeholders

Anything in `[[double brackets]]` is placeholder text. It is highlighted on the page so nobody mistakes it for the real thing.

    npm run placeholders     # lists every one left, with file and line

The build refuses to publish on amplified.co.uk while any are left. Previews and the demo address still build.

Product screens are drawn in `src/components/Screen.astro` with made-up data, and say so on the page. To use a real screenshot, add `screenshot: /library/name.webp` to the product. If a screen in the opening changes, retake its picture with `scripts/wall.mjs`.

### The platform name

`platform.name` in `site/settings.yaml` is the only place the platform is named. No page mentions EmberNest, because it may be brought under the Amplified name.

## Before launch

- Replace the placeholders. The G-Cloud 15 page needs lots, service IDs, prices, Cyber Essentials details and documents. Prices must match the listings exactly.
- Add `bookingUrl` in `site/settings.yaml`.
- The contact form writes an email for the visitor to send. Connect a form service if you want it to arrive by itself.

- Confirm the 38%, 12% and Elsevier results can be published.
- Duncan to check the product descriptions and which are available.
- Simon and Duncan to agree the names and which products each piece of work leaves running (`leaves` in `engagements/*.md`).
- Trade mark check on "Amp Store".
- Confirm the two article authors in `articles/*.md`. Names are stored but not shown.
- Review the privacy policy. It was carried over from the old site and describes forms, a newsletter and analytics this site does not have.
- Redirects from the old addresses are in `vercel.json` and are temporary until launch.
- `npm run preview:pack` makes a single-page copy for sharing. It is not for the live site.

## The 3D opening

`src/scripts/hero.js` holds the camera route as a list of points. Light and shadow are baked into the pictures in `public/media`, so it runs on ordinary phones and laptops.

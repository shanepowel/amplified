# Amplified website

Astro site. 39 pages, no database. Built files can be hosted anywhere (Vercel is the simplest).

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

## Before launch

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

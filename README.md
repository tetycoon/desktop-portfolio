# Tech Tycoon Academy Desktop

A full-screen macOS desktop for the Tech Tycoon Academy section. It fills the whole browser width and one screen of height (even inside a padded container), with a menu bar, widgets, a dock that magnifies on hover (apps plus LinkedIn, YouTube, Facebook, X and Moj shortcuts), and app windows that can be dragged, resized, minimised into the dock, maximised and closed. On phones it shows a home-screen app grid with a short dock:

| Dock icon | Opens |
|---|---|
| Tech Tycoon logo | **Academy** app: overview, courses (₹99 / ₹4,999 / ₹2,999), shortcuts to site pages, contact |
| Instagram | **Instagram-style profile** for @techtycoon_digitalsolutions: highlights, post grid, post view (double-tap to like) |
| Photos | **Photos** gallery: albums, favourites, and a full-screen viewer with previous/next, arrow keys, swipe and a filmstrip |
| Courses | **App Store–style** course browser: featured course, all programs, detail pages; Enroll opens Messages |
| Projects | **Finder-style** project browser with Quick Look previews (double-click or Space). Edit `PROJECTS` in `academyData.js` |
| Messages | **Contact chat**: quick replies, call/email actions, and a composer that opens the visitor's email app |

Every app opens inside the desktop, not in a new browser tab. Minimised windows shrink into their dock icon, and the green button switches to full screen (the dock and menu bar slide away). The desktop also has a calendar, a live clock and a programs card, and the menu bar has shortcuts to each app.

It uses the same stack as techtycoon.in (React, Tailwind, `framer-motion`), so **no new libraries** are needed. It respects reduced-motion settings.

## Add it to techtycoon.in (Create React App)

1. Copy `src/components/AcademyDesktop/` into the site's `src/components/`.
2. Copy `public/academy/` into the site's `public/`.
3. In the component that renders the **Training & Workshops** grid, add the section right after the cards grid and before the "Need more information?" block:

   ```jsx
   import { Link } from 'react-router-dom';
   import { AcademyDesktopSection } from './components/AcademyDesktop';

   {/* …existing cards grid stays exactly as is… */}
   <AcademyDesktopSection LinkComponent={Link} />
   ```

   `LinkComponent` keeps internal shortcuts (`/workshop`, `/ai-filmmaking` …) inside the single-page app. `<AcademyDesktop />` on its own fills whatever parent you give it, so give that parent a width and height. Social profile links are in `SOCIAL` in `academyData.js`; the **Moj** link is a placeholder until you add the real profile URL.
4. Check that Tailwind's `content` setting includes `./src/**/*.{js,jsx}` (CRA + Tailwind setups usually already do).

## Adding your own photos

1. Put JPG/PNG/WebP files in `public/academy/photos/originals/`.
2. Run `npm install sharp --no-save` once, then `node scripts/prepare-assets.mjs`. This creates optimised `name.webp` (max 1600px) and `name-thumb.webp` (480px) files.
3. List them in `PHOTOS` in `src/components/AcademyDesktop/academyData.js`. Set the album (`Workshops`, `Creative`, `People`) and optionally `favorite: true`.
4. Full-size photos can also point straight at the original file with `src` (see the `orig` helper), so uploads are served untouched.

Instagram posts and highlights reuse photos by `id`. Add each real post's link as `url` so "View on Instagram" goes to that post.

## Theme colours

The desktop follows the layout, glass, blur, shadows and motion of a macOS reference. All colours (wallpaper, menu bar, dock, windows, widgets, feature card) are in **`theme.js`**, and changing that file re-themes the whole desktop. To use a photo as the wallpaper, set `wallpaper.image` to its URL. It is shown in greyscale and tinted with the theme colours.

The menu bar uses **Inter** and **Caesar Dressing** (for the "TT" monogram). On the live site, add both to the Google Fonts link next to the existing fonts:
`family=Caesar+Dressing&family=Inter:wght@100;300;400;500;600;700`

## Editing content

All text, prices, links and contact details are in **`academyData.js`**. Instagram `followers`/`following` are `null`, so they are hidden; fill them in to show real numbers.

## Run this demo locally

```bash
npm install
npm run dev      # http://localhost:5173
```

`src/demo/App.jsx` is a preview page only. It recreates the live cards so you can see the placement, and it is not needed on the real site.

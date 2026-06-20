# Narayani — Daily Menu Builder (React)

A small React app to fill in your daily **Breakfast / Lunch / Dinner** menu on the
Narayani template and export it as an image to share on WhatsApp / Instagram.

Built with **React 18 + Vite**. Image export uses **html2canvas**.

---

## Requirements

- [Node.js](https://nodejs.org) 18 or newer (this also installs `npm`).

## Run it locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173). Edit any line in the
scrolls, add/remove lines, then click **Download image**.

## Build for production

```bash
npm run build
```

This creates a `dist/` folder containing static files (HTML/CSS/JS + image).

## Put it online — free options

- **Netlify Drop (easiest):** open https://app.netlify.com/drop and drag the
  `dist/` folder onto the page. You get a public link instantly.
- **Vercel:** `npm i -g vercel` then run `vercel`, or connect the repo at vercel.com.
- **GitHub Pages:** push the repo and publish the `dist/` folder. If your site
  lives under a subpath (e.g. `username.github.io/narayani-menu/`), open
  `vite.config.js`, uncomment the `base` line and set it to `'/narayani-menu/'`
  **before** running `npm run build`.

---

## Project structure

```
narayani-menu/
├── index.html            Loads Google Fonts + mounts the app
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx          App entry
│   ├── App.jsx           Renders <MenuBuilder />
│   ├── MenuBuilder.jsx   The whole builder UI + image export
│   ├── menu-config.js    Scroll positions + default text size
│   ├── styles.css        All styling
│   └── assets/
│       └── template.png  Your menu background image
```

## Customising

- **Swap the background:** replace `src/assets/template.png` with a new image.
  If the scrolls move, update the percentages in `src/menu-config.js`
  (`l` = left, `r` = right, `t` = top, `b` = bottom — each a % inset of the image).
- **Default text size:** change `FONT_FRACTION` in `src/menu-config.js`.
- **Colours / fonts:** edit `src/styles.css` (see `--menu-ink`, `.item`, `.price`).
- **Rename a section** (e.g. "Dinner" → "Thali Special"): the labels live on the
  template image itself, so edit the image, or move to editable headers (ask and
  this can be added).

---

## Add it to an EXISTING React project instead

You don't need this whole project — `MenuBuilder` is self-contained:

1. Copy into your app: `src/MenuBuilder.jsx`, `src/menu-config.js`,
   `src/assets/template.png`, and the rules from `src/styles.css`.
2. Install the one dependency:

   ```bash
   npm install html2canvas
   ```

3. Make sure the Google Fonts `<link>` tags from `index.html` are present in your
   own HTML `<head>` (Playfair Display + Noto Serif Devanagari).
4. Render it anywhere:

   ```jsx
   import MenuBuilder from './MenuBuilder.jsx'

   function Page() {
     return <MenuBuilder />
   }
   ```

---

## Notes

- Empty menu lines are automatically left out of the exported image.
- For the most reliable download, use a normal browser tab; on phones you can
  also long-press the preview image to save it.

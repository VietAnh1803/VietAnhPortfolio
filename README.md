# Nguyen Viet Anh · Portfolio

Personal portfolio for Nguyen Viet Anh, a data engineer working with Oracle data warehousing, CDC, and streaming ingestion.

[View portfolio](https://vietanh1803.github.io/VietAnhPortfolio/) · [GitHub profile](https://github.com/VietAnh1803)

## Run locally

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. The site is built with React, Vite, native CSS, and self-hosted fonts. It has no backend or analytics.

Run `npm run lint` and `npm run format:check` before publishing.

## Build and deploy

```bash
npm run build
npm run preview
npm run deploy
```

`npm run deploy` builds the site and publishes `dist/` to the existing `gh-pages` branch. The Vite base path is `/VietAnhPortfolio/`, matching the GitHub Pages project URL. GitHub Pages should use the `gh-pages` branch root as its publishing source.

## Content notes

- Project summaries cover professional, academic, and independent work. Model results include their evaluation conditions and limitations.
- The opening scene (`src/scene.js`) is plain WebGL without a library. It shows made-up data and stops when it is off screen or when reduced motion is requested.
- Certificate links open the issuer verification pages.
- `public/` contains the assets used by the website, including the downloadable CV and certificate previews.
- The `public/.nojekyll` file keeps GitHub Pages from applying Jekyll processing to the Vite output.

The site respects `prefers-reduced-motion`. No client-side routing is used, so all sections are accessible from the single project URL.

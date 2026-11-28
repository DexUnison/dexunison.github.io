# DexUnison project page

Source for https://dexunison.github.io/.

This is a static website. No build step or dependencies are required.

## Local preview

Run `python3 -m http.server 8000` in this directory and open `http://localhost:8000`.

## Publication

GitHub Pages serves the root of the `main` branch. The `.nojekyll` file preserves the static assets.

- `index.html`: page content and metadata
- `style.css`: layout and responsive styles
- `app.js`: video previews, task catalog, and interactive results
- `catalog.json`: the 100-task catalog
- `assets/`: paper, figures, images, and videos

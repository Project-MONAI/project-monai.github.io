# Project MONAI Website

This repository contains the source code and content for the Project MONAI website found at [project-monai.github.io](https://project-monai.github.io/). For more information about MONAI, visit the [Project-MONAI GitHub](https://github.com/Project-MONAI).

## Features

- Astro 7 static-site build (one `.html` per route) with Tailwind CSS
- Model Zoo as a self-contained Vue 3 SPA (`public/src/model-zoo-vue.js`)
- LLM enablement: `.md` twin per page, `llms.txt` / `llms-full.txt`, `sitemap-llms.xml`,
  agent-aware GA4 analytics (see `docs/ANALYTICS.md`)
- Generated sitemaps and crawler-friendly `robots.txt`
- LAN-accessible dev server with HMR

## Prerequisites

- Node.js (v22.23.4 or higher; Astro 7 minimum)
- npm (v10 or higher)

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/Project-MONAI/project-monai.github.io.git
   cd project-monai.github.io
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the dev server (LAN-accessible on port 3000):
   ```bash
   npm run dev
   ```

   The site will be available at `http://localhost:3000` and on your LAN IP.

## Project Structure

```
project-monai.github.io/
├── astro.config.mjs        # Astro config (Tailwind, MDX, sitemap, md-twins, llms-txt)
├── public/                 # Static assets served as-is
│   └── src/                # Vue UMD app (model-zoo)
├── src/
│   ├── pages/              # Routes (.astro files emit *.html)
│   ├── layouts/            # BaseLayout.astro
│   ├── components/         # Header, Footer, BaseHead
│   ├── integrations/       # md-twins + llms-txt build hooks
│   └── styles/global.css   # Tailwind entry
├── scripts/                # Visual snapshot/diff tooling, model-data generator
└── docs/                   # Design, architecture, and analytics reference docs
```

## Development

### Adding New Pages

1. Create a new file in `src/pages/<name>.astro` (or under a subdirectory).
2. Use the BaseLayout pattern:
   ```astro
   ---
   import BaseLayout from '../layouts/BaseLayout.astro';
   const frontmatter = {
     title: 'Page Title | MONAI',
     description: 'Page description',
     canonical: 'https://project-monai.github.io/<name>.html',
   };
   ---
   <BaseLayout {...frontmatter}>
     <!-- Page content -->
   </BaseLayout>
   ```
3. Follow `docs/DESIGN.md` (direction, alignment and color rules) and `docs/STYLEGUIDE.md` (component recipes); see `AGENTS.md` for repo conventions and load-bearing invariants.

### Model Zoo Development

The Model Zoo page reads `public/model_data.json`. `npm run build` runs `npm run fetch-models` first, which uses (in order):

- `scripts/model_data.json` if you generated it locally (see step 3),
- otherwise the live site's copy (`https://project-monai.github.io/model_data.json`),
- otherwise `model_data.sample.json`.

The data is built from released bundles in `models/model_info.json` of the [model-zoo repository](https://github.com/Project-MONAI/model-zoo), so bundles that exist only on its `dev` branch do not appear until they are released.

1. Fetch model data:
   ```bash
   npm run fetch-models
   ```

2. The sample data file `model_data.sample.json` provides a small set of representative models for development.

3. To regenerate model data from the model-zoo repository (optional):
   ```bash
   # first run clones; later runs update the existing checkout
   git clone --depth 1 https://github.com/Project-MONAI/model-zoo.git scripts/model-zoo \
     || git -C scripts/model-zoo pull --ff-only
   pip install -r requirements.txt
   python scripts/process_models.py   # writes scripts/model_data.json (gitignored)
   npm run fetch-models               # copies it into public/
   ```

### Banner System

The website includes a flexible banner system for announcements and surveys. The banner system lives in the Astro `Header` component (`src/components/Header.astro`) and automatically appears on all pages.

#### Adding a New Banner

1. Edit `src/components/Header.astro` and add your banner to the `banners` array in the `bannerSystem()` function:
   ```javascript
   {
       id: 'unique-banner-id',          // Unique per announcement: dismissal is stored per id, forever
       message: 'Your announcement',     // Main banner text
       link: 'https://example.com',     // Optional link URL
       linkText: 'Learn more →',        // Link text
       bgColor: 'bg-brand-primary',     // Tailwind background class
       icon: 'check',                   // Icon type: 'check' or 'megaphone'
       priority: 1                      // Higher priority shows first
   }
   ```

2. Background colors: banner text is always `text-gray-900`, so use light backgrounds that keep
   at least 4.5:1 contrast with it (dark fills like `bg-purple-600` fail):
   - `bg-brand-primary` - Teal (default MONAI color)
   - `bg-sky-200` - Light blue (for surveys/feedback)
   - `bg-amber-300` - Amber (for urgent announcements)

3. Banner features:
   - Only one banner displays at a time (highest priority non-dismissed)
   - Users can dismiss banners (stored in localStorage)
   - Header automatically adjusts position when banner is visible
   - Smooth transitions on dismiss

#### Example Banners

Version announcement (give every release a new `id`, or visitors who dismissed the previous one never see it):
```javascript
{
    id: 'monai_core_v1.6.2',
    message: 'MONAI Core v1.6.2 is now available!',
    link: 'https://monai.readthedocs.io/en/stable/whatsnew_1_6_2.html',
    linkText: 'See what\'s new →',
    bgColor: 'bg-brand-primary',
    icon: 'check',
    priority: 2
}
```

Survey/Feedback request:
```javascript
{
    id: 'community-survey-2024',
    message: 'Help shape the future of MONAI!',
    link: 'https://survey-link.com',
    linkText: 'Take our 5-minute survey →',
    bgColor: 'bg-purple-600',
    icon: 'megaphone',
    priority: 1
}
```

## Building for Production

1. Build the site:
   ```bash
   npm run build
   ```

   This runs `npm run fetch-models` (to populate `public/model_data.json`) and then `astro build`, producing the production output in `dist/`.

## Deployment

The site is automatically deployed to GitHub Pages via the `.github/workflows/deploy.yml` workflow when changes are pushed to `master` or `main`, and rebuilt every Monday so newly released Model Zoo bundles appear without a site commit. The workflow:

1. Clones the [model-zoo repository](https://github.com/Project-MONAI/model-zoo) and runs `scripts/process_models.py` to generate `scripts/model_data.json`. If that fails or yields fewer than 20 models, the file is removed and the build falls back to the live site's copy.
2. Runs `npm ci`, `npm test`, and `npm run build`.
3. Uploads `dist/` as the GitHub Pages artifact and deploys it.

A separate workflow, `.github/workflows/link-check.yml`, builds the site on the 1st of each month and checks every link with [lychee](https://github.com/lycheeverse/lychee). A failed run lists the broken links in its job summary. Hosts that block automated requests are skipped via `.lycheeignore`.

### Updating the Tutorials page

Tutorials, talks, and video series are data arrays at the top of `src/pages/tutorials.astro`; add or edit one object and the page renders it. Filters can be linked directly, e.g. `tutorials.html#label` or `tutorials.html#core&beginner`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## Support

If you need help or have questions:
1. Open an issue in this repository

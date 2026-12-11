// Tailwind 3 runs as a plain PostCSS plugin (Vite loads this file).
// @astrojs/tailwind was dropped in the Astro 7 upgrade; CSS minification is Vite's job.
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

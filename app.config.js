// Base path is enabled only for the GitHub Pages browser export.
// Native builds and local web development continue using root paths.
module.exports = ({ config }) => ({
  ...config,
  web: { ...config.web, output: 'single' },
  experiments: {
    ...config.experiments,
    ...(process.env.GITHUB_PAGES === 'true' ? { baseUrl: '/Wander' } : {}),
  },
});

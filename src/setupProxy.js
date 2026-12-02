// Development proxy: forwards /api requests to the MLLabelParser API.
// Used instead of the "proxy" field in package.json, which breaks
// `yarn start` on hosts without a detectable LAN IP (react-scripts 5 bug).
const { createProxyMiddleware } = require('http-proxy-middleware')

module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: process.env.API_URL || 'http://localhost:8000',
      changeOrigin: true,
    })
  )
}

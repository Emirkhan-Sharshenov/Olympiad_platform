/** @type {import('next').NextConfig} */
const withIntl = require('next-intl/plugin')('./src/i18n.ts')

const nextConfig = {
  experimental: { typedRoutes: false },
  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
}

module.exports = withIntl(nextConfig)

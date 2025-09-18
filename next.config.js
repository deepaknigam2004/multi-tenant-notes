/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: '/notes/:path*', destination: '/api/notes/:path*' },
      { source: '/notes', destination: '/api/notes' },
      { source: '/auth/:path*', destination: '/api/auth/:path*' },
      { source: '/tenants/:slug/upgrade', destination: '/api/tenants/:slug/upgrade' },
      { source: '/tenants/:slug/invite', destination: '/api/tenants/:slug/invite' },
      { source: '/health', destination: '/api/health' },
    ]
  }
}

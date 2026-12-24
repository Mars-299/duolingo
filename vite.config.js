import process from 'node:process'
import { setupAuth } from './auth.mjs'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite';
// https://vite.dev/config/
function accounts(server) {
  setupAuth(server, new URL('./.env.accounts.sqlite', import.meta.url))
}

export default defineConfig({
  plugins: [
    { name: 'accounts', configureServer: accounts, configurePreviewServer: accounts },
    {
      name: 'production-search',
      apply: 'build',
      transformIndexHtml() {
        const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
        if (!host || !/^[a-z0-9.-]+$/i.test(host)) return
        return [{ tag: 'link', attrs: { rel: 'canonical', href: 'https://' + host + '/' } }]
      },
      generateBundle() {
        const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
        if (!host || !/^[a-z0-9.-]+$/i.test(host)) return
        const root = 'https://' + host + '/'
        this.emitFile({ type: 'asset', fileName: 'robots.txt',
          source: 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' + root + 'sitemap.xml\n' })
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml',
          source: '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + root + '</loc></url></urlset>' })
      },
    },
    react(),
      tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})

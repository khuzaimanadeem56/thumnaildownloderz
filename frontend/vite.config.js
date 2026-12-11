import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const DEFAULT_SITE_URL = 'https://thumnaildownloderz.vercel.app'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://img.youtube.com https://i.ytimg.com https://i1.ytimg.com https://i2.ytimg.com https://i3.ytimg.com https://i4.ytimg.com; connect-src 'self' https://www.youtube.com https://img.youtube.com https://i.ytimg.com blob: data:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

function siteUrlSeoPlugin(siteUrl) {
  const normalizedSiteUrl = (siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    name: 'site-url-seo',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', normalizedSiteUrl)
    },
    closeBundle() {
      if (normalizedSiteUrl === DEFAULT_SITE_URL) return
      const distDir = path.resolve(__dirname, 'dist')
      for (const fileName of ['robots.txt', 'sitemap.xml']) {
        const filePath = path.join(distDir, fileName)
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf8')
          fs.writeFileSync(
            filePath,
            content.replaceAll(DEFAULT_SITE_URL, normalizedSiteUrl),
            'utf8',
          )
        }
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '')
  const siteUrl = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(
    /\/+$/,
    '',
  )

  return {
    plugins: [tailwindcss(), siteUrlSeoPlugin(siteUrl)],
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
    preview: {
      headers: SECURITY_HEADERS,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  }
})

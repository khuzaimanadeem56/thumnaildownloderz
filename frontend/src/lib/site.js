export const DEFAULT_SITE_URL = 'https://thumnaildownloderz.vercel.app'
export const SITE_URL = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

export function buildCanonicalUrl(pathname = '/') {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`
}

export function setPageSeo({ title, description, pathname = '/', noIndex = false }) {
  if (title) {
    document.title = title
  }

  if (description) {
    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) {
      metaDesc = document.createElement('meta')
      metaDesc.name = 'description'
      document.head.appendChild(metaDesc)
    }
    metaDesc.setAttribute('content', description)
  }

  const canonicalHref = buildCanonicalUrl(pathname)
  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalHref)

  let ogUrl = document.querySelector('meta[property="og:url"]')
  if (!ogUrl) {
    ogUrl = document.createElement('meta')
    ogUrl.setAttribute('property', 'og:url')
    document.head.appendChild(ogUrl)
  }
  ogUrl.setAttribute('content', canonicalHref)

  let robotsMeta = document.querySelector('meta[name="robots"]')
  if (noIndex) {
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta')
      robotsMeta.name = 'robots'
      document.head.appendChild(robotsMeta)
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow')
  } else if (robotsMeta) {
    robotsMeta.remove()
  }
}

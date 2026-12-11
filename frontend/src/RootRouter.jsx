import { Suspense, lazy, useEffect, useState } from 'react'
import App from './App.jsx'
import { BlogArticlePage } from './components/BlogArticlePage.jsx'
import { LegalPage } from './components/LegalPage.jsx'
import { NotFoundPage } from './components/NotFoundPage.jsx'

const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'))

function normalizePathname(rawPathname) {
  const trimmed = (rawPathname || '/').replace(/\/+$/, '')
  return trimmed || '/'
}

export function RootRouter() {
  const [pathname, setPathname] = useState(() => normalizePathname(window.location.pathname))

  useEffect(() => {
    const onPopState = () => setPathname(normalizePathname(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  if (pathname === '/') {
    return <App />
  }

  if (pathname === '/privacy-policy') {
    return <LegalPage docKey="privacy" />
  }

  if (pathname === '/terms') {
    return <LegalPage docKey="terms" />
  }

  if (pathname === '/dmca') {
    return <LegalPage docKey="dmca" />
  }

  const blogMatch = pathname.match(/^\/blog\/([^/]+)$/)
  if (blogMatch) {
    return <BlogArticlePage slug={decodeURIComponent(blogMatch[1])} />
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
            Loading Admin Portal…
          </div>
        }
      >
        <AdminDashboard />
      </Suspense>
    )
  }

  return <NotFoundPage pathname={pathname} />
}

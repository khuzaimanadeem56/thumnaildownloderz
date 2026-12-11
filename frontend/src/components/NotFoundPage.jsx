import { useEffect } from 'react'
import { setPageSeo } from '../lib/site.js'
import { BrandWordmark } from './BrandWordmark.jsx'
import { Footer } from './Footer.jsx'
import { Icon } from './Icons.jsx'
import '../App.css'

export function NotFoundPage({ pathname = '' }) {
  useEffect(() => {
    setPageSeo({
      title: '404 — Page Not Found | Thumbly',
      description: 'The requested page could not be found on Thumbly.',
      pathname: pathname || '/404',
      noIndex: true,
    })
  }, [pathname])

  return (
    <div className="app-shell studio-bg relative flex min-h-screen flex-col overflow-x-clip text-zinc-100">
      <div
        className="studio-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        aria-hidden="true"
      />

      <header className="studio-navbar sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandWordmark href="/" />
          <a
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF0033] px-4 text-xs font-semibold text-white shadow-[0_4px_18px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e]"
          >
            <span>Go Home</span>
            <Icon name="arrow" size={14} />
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="studio-card w-full rounded-2xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur-md sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FF0033]/35 bg-[#FF0033]/10 px-3.5 py-1 text-xs font-bold tracking-widest text-rose-300 uppercase">
            Error 404
          </span>
          <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Page Not Found
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
            The page{pathname ? ` (${pathname})` : ''} does not exist or may have been moved. Head
            back to the homepage to grab YouTube thumbnails in HD with 4K Upscale.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FF0033] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e]"
            >
              <span>Back to Home</span>
              <Icon name="arrow" size={15} />
            </a>
            <a
              href="/#blogs"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Browse Blog Guides</span>
            </a>
          </div>
        </div>
      </main>

      <Footer basePath="/" />
    </div>
  )
}

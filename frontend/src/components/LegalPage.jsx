import { useEffect } from 'react'
import { LEGAL_DOCS } from '../lib/legalDocs.js'
import { setPageSeo } from '../lib/site.js'
import { BrandWordmark } from './BrandWordmark.jsx'
import { Footer } from './Footer.jsx'
import { Icon } from './Icons.jsx'
import '../App.css'

const LEGAL_NAV = [
  { key: 'privacy', path: '/privacy-policy', label: 'Privacy Policy' },
  { key: 'terms', path: '/terms', label: 'Terms of Service' },
  { key: 'dmca', path: '/dmca', label: 'DMCA' },
]

export function LegalPage({ docKey }) {
  const doc = LEGAL_DOCS[docKey]

  useEffect(() => {
    if (!doc) return
    setPageSeo({
      title: doc.pageTitle,
      description: doc.metaDescription,
      pathname: doc.path,
    })
    window.scrollTo({ top: 0 })
  }, [doc])

  if (!doc) return null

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
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
          >
            <span>← Back to Downloader</span>
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-10">
          <div className="mb-8 border-b border-white/10 pb-6">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
              {doc.badge}
            </span>
            <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {doc.title}
            </h1>

            <nav className="mt-5 flex flex-wrap gap-2" aria-label="Legal pages">
              {LEGAL_NAV.map((item) => (
                <a
                  key={item.key}
                  href={item.path}
                  aria-current={item.key === doc.key ? 'page' : undefined}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    item.key === doc.key
                      ? 'border-[#FF0033]/50 bg-[#FF0033]/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="space-y-7 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-bold text-white">{section.heading}</h2>
                <p className="mt-2 leading-relaxed text-zinc-400">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <a
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e]"
            >
              <span>Open Thumbnail Downloader</span>
              <Icon name="arrow" size={15} />
            </a>
          </div>
        </article>
      </main>

      <Footer basePath="/" />
    </div>
  )
}

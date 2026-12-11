import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api.js'
import { setPageSeo } from '../lib/site.js'
import { BrandWordmark } from './BrandWordmark.jsx'
import { Footer } from './Footer.jsx'
import { Icon } from './Icons.jsx'
import { MarkdownContent } from './MarkdownContent.jsx'
import { NotFoundPage } from './NotFoundPage.jsx'
import '../App.css'

function formatSafeDate(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function BlogArticlePage({ slug }) {
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let mounted = true

    apiRequest(`/blogs/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!mounted) return
        if (data?.blog) {
          setBlog(data.blog)
          setNotFound(false)
          setPageSeo({
            title: `${data.blog.title} — Thumbly Blog`,
            description:
              data.blog.excerpt ||
              'Creator guides and technical tips from the Thumbly YouTube Thumbnail Downloader blog.',
            pathname: `/blog/${data.blog.slug || slug}`,
          })
        } else {
          setNotFound(true)
        }
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setNotFound(true)
        setLoading(false)
      })

    window.scrollTo({ top: 0 })
    return () => {
      mounted = false
    }
  }, [slug])

  if (!loading && (notFound || !blog)) {
    return <NotFoundPage pathname={`/blog/${slug}`} />
  }

  const formattedDate = blog ? formatSafeDate(blog.createdAt) : ''
  const wordCount = blog ? (blog.content || '').split(/\s+/).filter(Boolean).length : 0
  const readTime = Math.max(1, Math.round(wordCount / 200))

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
            href="/#blogs"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
          >
            <span>← All Articles</span>
          </a>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {loading ? (
          <div className="studio-card space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <div className="skeleton-shimmer h-5 w-32 rounded-md" />
            <div className="skeleton-shimmer h-9 w-4/5 rounded-md" />
            <div className="skeleton-shimmer h-4 w-full rounded" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded" />
            <div className="skeleton-shimmer h-4 w-3/4 rounded" />
          </div>
        ) : (
          <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md sm:p-10">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FF0033]/30 bg-[#FF0033]/10 px-2.5 py-1 font-semibold tracking-wide text-rose-300 uppercase">
                <Icon name="tag" size={11} />
                {blog.category || 'YouTube Tips'}
              </span>
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="calendar" size={12} /> {formattedDate}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Icon name="time" size={12} /> {readTime} min read
              </span>
            </div>

            <h1 className="font-display mb-5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              {blog.title}
            </h1>

            <div className="mb-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#FF0033] to-rose-600 text-white shadow-md shadow-[#FF0033]/30">
                <Icon name="sparkle" size={15} />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Thumbly Editorial</div>
                <div className="text-xs text-zinc-400">Creator Optimization &amp; Strategy</div>
              </div>
            </div>

            {blog.excerpt && (
              <div className="mb-6 rounded-r-xl border-l-2 border-[#FF0033] bg-[#FF0033]/[0.07] px-5 py-4 text-sm leading-relaxed text-zinc-200 italic">
                {blog.excerpt}
              </div>
            )}

            <MarkdownContent content={blog.content} />

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <a
                href="/#blogs"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-zinc-200 transition hover:border-white/25 hover:text-white"
              >
                ← Back to Blog
              </a>
              <a
                href="/"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e]"
              >
                <span>Download YouTube Thumbnails</span>
                <Icon name="arrow" size={15} />
              </a>
            </div>
          </article>
        )}
      </main>

      <Footer basePath="/" />
    </div>
  )
}

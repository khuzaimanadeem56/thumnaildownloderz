import { Icon } from './Icons.jsx'

function formatSafeDate(value, monthStyle = 'short') {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    month: monthStyle,
    day: 'numeric',
    year: 'numeric',
  })
}

function renderInlineText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-rose-300"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function formatBlogContent(content) {
  if (!content) return null
  const sections = content.split(/\n\s*\n/)
  return sections.map((section, idx) => {
    const trimmed = section.trim()
    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={idx} className="font-display mt-7 mb-3 text-lg font-bold text-white">
          {trimmed.slice(4)}
        </h4>
      )
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={idx} className="font-display mt-8 mb-3 text-xl font-bold text-white">
          {trimmed.slice(3)}
        </h3>
      )
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items = trimmed
        .split('\n')
        .filter((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))
      return (
        <ul key={idx} className="mb-5 list-disc space-y-2 pl-5 text-zinc-300">
          {items.map((item, itemIdx) => {
            const text = item.replace(/^[-*]\s+/, '')
            return <li key={itemIdx}>{renderInlineText(text)}</li>
          })}
        </ul>
      )
    }
    if (/^\d+\.\s/.test(trimmed)) {
      const items = trimmed.split('\n').filter((l) => /^\d+\.\s/.test(l.trim()))
      return (
        <ol key={idx} className="mb-5 list-decimal space-y-2 pl-5 text-zinc-300">
          {items.map((item, itemIdx) => {
            const text = item.replace(/^\d+\.\s+/, '')
            return <li key={itemIdx}>{renderInlineText(text)}</li>
          })}
        </ol>
      )
    }
    return (
      <p key={idx} className="mb-4 leading-relaxed text-zinc-300">
        {renderInlineText(trimmed)}
      </p>
    )
  })
}

function BlogCard({ blog, onSelect }) {
  const formattedDate = formatSafeDate(blog.createdAt, 'short')
  const wordCount = (blog.content || '').split(/\s+/).filter(Boolean).length
  const readTime = Math.max(1, Math.round(wordCount / 200))

  return (
    <article
      className="studio-card group flex cursor-pointer flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#FF0033]/40 hover:shadow-[0_18px_45px_rgba(0,0,0,0.4)]"
      onClick={() => onSelect(blog)}
      tabIndex={0}
      role="button"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(blog)
        }
      }}
      aria-label={`Read article: ${blog.title}`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#FF0033]/30 bg-[#FF0033]/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-rose-300 uppercase">
          <Icon name="tag" size={11} />
          {blog.category || 'YouTube Tips'}
        </span>
        <span className="studio-text-muted inline-flex items-center gap-1 text-xs text-zinc-400">
          <Icon name="time" size={12} /> {readTime} min read
        </span>
      </div>

      <h3 className="studio-text-strong font-display mb-2.5 line-clamp-2 text-lg font-bold leading-snug text-white transition-colors group-hover:text-rose-300">
        {blog.title}
      </h3>
      <p className="studio-text-body mb-5 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-400">
        {blog.excerpt || (blog.content ? `${blog.content.slice(0, 160)}…` : '')}
      </p>

      <div className="studio-divider flex items-center justify-between border-t border-white/10 pt-4 text-xs">
        <span className="studio-text-muted inline-flex items-center gap-1.5 text-zinc-400">
          {formattedDate && (
            <>
              <Icon name="calendar" size={12} /> {formattedDate}
            </>
          )}
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-rose-400 transition-all group-hover:gap-2.5 group-hover:text-rose-300">
          Read article <Icon name="arrow" size={13} />
        </span>
      </div>
    </article>
  )
}

export function BlogModal({ blog, onClose }) {
  if (!blog) return null

  const formattedDate = formatSafeDate(blog.createdAt, 'long')
  const wordCount = (blog.content || '').split(/\s+/).filter(Boolean).length
  const readTime = Math.max(1, Math.round(wordCount / 200))

  return (
    <div
      className="modal-backdrop-anim fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <section
        className="modal-panel-anim relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:p-9"
        role="dialog"
        aria-modal="true"
        aria-label={blog.title}
      >
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            type="button"
            onClick={onClose}
          >
            ← Back to articles
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
            type="button"
            onClick={onClose}
            aria-label="Close article"
          >
            <Icon name="close" size={17} />
          </button>
        </div>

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

        <h2 className="font-display mb-5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
          {blog.title}
        </h2>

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

        <div className="text-[15px] leading-relaxed">{formatBlogContent(blog.content)}</div>

        <div className="mt-8 flex justify-end border-t border-white/10 pt-5">
          <button
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white transition hover:bg-[#e6002e]"
            type="button"
            onClick={onClose}
          >
            Done reading
          </button>
        </div>
      </section>
    </div>
  )
}

export function BlogSection({
  blogs,
  blogsLoading,
  selectedCategory,
  onSelectCategory,
  onSelectBlog,
}) {
  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category || 'YouTube Tips')))]
  const filteredBlogs =
    selectedCategory === 'All'
      ? blogs
      : blogs.filter((b) => (b.category || 'YouTube Tips') === selectedCategory)

  return (
    <section
      className="studio-divider border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      id="blogs"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-rose-400 uppercase">
            Creator Resources &amp; Guides
          </span>
          <h2 className="studio-text-strong font-display mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Latest from the Thumbly Blog
          </h2>
          <p className="studio-text-body mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Actionable CTR tips, 1280×720 safe-zone specs, and format optimization guides for
            growing YouTube channels.
          </p>
        </div>

        {categories.length > 1 && (
          <div
            className="mb-9 flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Blog categories"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === category
                    ? 'border-[#FF0033]/50 bg-[#FF0033]/20 text-white shadow-[0_4px_16px_rgba(255,0,51,0.2)]'
                    : 'studio-subtle-btn border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
                onClick={() => onSelectCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {blogsLoading ? (
          <div
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading articles"
          >
            {Array.from({ length: 3 }, (_, idx) => (
              <div
                key={idx}
                className="studio-card space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <div className="skeleton-shimmer h-5 w-24 rounded-md" />
                <div className="skeleton-shimmer h-6 w-5/6 rounded-md" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-3.5 w-full rounded" />
                  <div className="skeleton-shimmer h-3.5 w-4/5 rounded" />
                </div>
                <div className="skeleton-shimmer h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog) => (
              <BlogCard key={blog._id || blog.slug} blog={blog} onSelect={onSelectBlog} />
            ))}
          </div>
        ) : (
          <div className="studio-card flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl border border-[#FF0033]/30 bg-[#FF0033]/10 text-rose-400">
              <Icon name="book" size={22} />
            </div>
            <h3 className="studio-text-strong font-display text-base font-bold text-white">
              No articles published yet
            </h3>
            <p className="studio-text-body text-sm text-zinc-400">
              Check back soon or publish your first article from the Admin Dashboard.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

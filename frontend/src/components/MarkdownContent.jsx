import ReactMarkdown from 'react-markdown'

const MARKDOWN_COMPONENTS = {
  h1: ({ children }) => (
    <h2 className="font-display mt-8 mb-3 text-2xl font-bold tracking-tight text-white">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h3 className="font-display mt-8 mb-3 text-xl font-bold tracking-tight text-white">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="font-display mt-7 mb-3 text-lg font-bold tracking-tight text-white">
      {children}
    </h4>
  ),
  h4: ({ children }) => (
    <h5 className="font-display mt-6 mb-2 text-base font-bold text-white">{children}</h5>
  ),
  p: ({ children }) => (
    <p className="mb-4 text-[15px] leading-relaxed text-zinc-300">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mb-5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-zinc-300">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-zinc-300">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed text-zinc-300">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em: ({ children }) => <em className="italic text-zinc-200">{children}</em>,
  code: ({ children }) => (
    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-rose-300">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="mb-5 overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs text-zinc-200">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-5 rounded-r-xl border-l-2 border-[#FF0033] bg-[#FF0033]/[0.07] px-5 py-3 text-sm text-zinc-200 italic">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const isExternal = typeof href === 'string' && /^https?:\/\//i.test(href)
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="font-medium text-rose-400 underline decoration-rose-400/50 underline-offset-2 transition hover:text-rose-300"
      >
        {children}
      </a>
    )
  },
}

export function MarkdownContent({ content }) {
  if (!content) return null
  return (
    <div className="markdown-article-body">
      <ReactMarkdown components={MARKDOWN_COMPONENTS}>{content}</ReactMarkdown>
    </div>
  )
}

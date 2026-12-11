import { useEffect } from 'react'
import { LEGAL_DOCS } from '../lib/legalDocs.js'

export function LegalModal({ docKey, onClose }) {
  const doc = docKey ? LEGAL_DOCS[docKey] : null

  useEffect(() => {
    if (!doc) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [doc, onClose])

  if (!doc) return null

  return (
    <div
      className="modal-backdrop-anim fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="modal-panel-anim relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
              {doc.badge}
            </span>
            <h2
              id="legal-modal-title"
              className="font-display mt-1 text-2xl font-extrabold tracking-tight text-white"
            >
              {doc.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${doc.title}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-zinc-300">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="font-display text-base font-bold text-white">{section.heading}</h3>
              <p className="mt-1.5 text-zinc-400">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white transition hover:bg-[#e6002e]"
          >
            Close
          </button>
        </div>
      </section>
    </div>
  )
}

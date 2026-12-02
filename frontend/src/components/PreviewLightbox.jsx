import { useEffect } from 'react'
import { Icon } from './Icons.jsx'

export function PreviewLightbox({ preview, captionTitle, onClose }) {
  useEffect(() => {
    if (!preview) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [preview, onClose])

  if (!preview) return null

  return (
    <div
      className="modal-backdrop-anim fixed inset-0 z-[1000] grid place-items-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="modal-panel-anim w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-[0_30px_100px_rgba(0,0,0,0.75)]"
        role="dialog"
        aria-modal="true"
        aria-label={`${preview.label} thumbnail preview`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <span className="block text-[10px] font-bold tracking-widest text-rose-400 uppercase">
              Thumbnail Preview
            </span>
            <h2 className="font-display text-base font-bold text-white">{preview.label}</h2>
          </div>
          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-200 transition hover:bg-white/10 hover:text-white"
            type="button"
            onClick={onClose}
            aria-label="Close preview"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <img
          src={preview.url}
          alt={`${preview.label} thumbnail preview`}
          className="block max-h-[70vh] w-full bg-[#050507] object-contain"
        />
        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-3 text-xs text-zinc-400">
          <span className="shrink-0 font-mono text-zinc-300">{preview.resolution}</span>
          <span className="min-w-0 truncate">{captionTitle}</span>
        </div>
      </section>
    </div>
  )
}

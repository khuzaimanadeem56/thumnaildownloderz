import { useState } from 'react'
import { apiUrl } from '../lib/api.js'
import { Icon } from './Icons.jsx'

const BADGE_TONES = {
  purple: 'border-[#FF0033]/40 bg-[#FF0033]/20 text-rose-200',
  blue: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  green: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  gray: 'border-white/15 bg-zinc-900/80 text-zinc-200',
}

export function ThumbnailCard({
  thumbnail,
  format,
  formatOptions,
  onFormatChange,
  onCopy,
  copied,
  onDownload,
  downloading,
  onPreview,
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const badgeTone = BADGE_TONES[thumbnail.badgeClass] || BADGE_TONES.gray

  return (
    <article className="studio-card group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_12px_36px_rgba(0,0,0,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF0033]/40 hover:shadow-[0_22px_50px_rgba(0,0,0,0.45)]">
      <button
        className="relative block aspect-video w-full cursor-zoom-in overflow-hidden border-b border-white/10 bg-[#050507] text-left"
        type="button"
        onClick={() => onPreview(thumbnail)}
        aria-label={`Preview ${thumbnail.label} thumbnail`}
      >
        {imageFailed ? (
          <span
            className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-zinc-400"
            role="img"
            aria-label="Thumbnail preview unavailable"
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-rose-400">
              <Icon name="play" size={24} />
            </span>
            <span className="text-sm font-medium text-zinc-300">Preview unavailable</span>
            <span className="text-xs text-zinc-500">
              YouTube did not provide this size for this video.
            </span>
          </span>
        ) : (
          <img
            src={apiUrl(thumbnail.url)}
            alt={`${thumbnail.label} (${thumbnail.resolution}) YouTube thumbnail`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.025]"
          />
        )}

        <span
          className={`absolute top-3 right-3 rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase backdrop-blur-md ${badgeTone}`}
        >
          {thumbnail.badge}
        </span>

        {!imageFailed && (
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/75 px-2.5 py-1 text-xs font-medium text-zinc-100 opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
            <Icon name="zoom" size={13} />
            <span>Preview</span>
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="studio-text-strong font-display text-base font-bold tracking-tight text-white">
                {thumbnail.label}
              </h3>
              {thumbnail.quality === 'max' && (
                <span className="rounded-md bg-[#FF0033]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-300">
                  maxresdefault
                </span>
              )}
            </div>
            <p className="studio-text-muted mt-1 font-mono text-xs text-zinc-400">
              {thumbnail.resolution} px
            </p>
          </div>

          <label className="inline-flex items-center gap-2">
            <span className="studio-text-muted text-xs font-medium text-zinc-400">Format</span>
            <select
              className="studio-select h-9 cursor-pointer rounded-lg border border-white/10 bg-zinc-900 px-2.5 text-xs font-semibold text-zinc-100 outline-none transition hover:border-white/25 focus:border-[#FF0033]"
              value={format}
              onChange={(event) => onFormatChange(event.target.value)}
              aria-label={`Image format for ${thumbnail.label}`}
            >
              {formatOptions.map((option) => (
                <option key={option} value={option} className="bg-zinc-900 text-zinc-100">
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,0,51,0.28)] transition hover:bg-[#e6002e] disabled:cursor-wait disabled:opacity-65"
            type="button"
            onClick={() => onDownload(thumbnail)}
            disabled={downloading}
          >
            {downloading ? (
              <>
                <span className="studio-spinner" />
                <span>Preparing…</span>
              </>
            ) : (
              <>
                <Icon name="download" size={16} />
                <span>Download {format}</span>
              </>
            )}
          </button>

          <button
            className={`studio-subtle-btn inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
              copied
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.09] hover:text-white'
            }`}
            type="button"
            onClick={() => onCopy(thumbnail)}
            aria-label={copied ? 'Image URL copied' : 'Copy image URL'}
            title="Copy image URL"
          >
            <Icon name={copied ? 'check' : 'copy'} size={15} />
            <span>{copied ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

import { apiUrl } from '../lib/api.js'
import { Icon } from './Icons.jsx'
import { ThumbnailCard } from './ThumbnailCard.jsx'
import { RecentLinks } from './RecentLinks.jsx'

export function ResultsSection({
  loading,
  thumbnails,
  videoId,
  metadata,
  formats,
  formatOptions,
  onFormatChange,
  onCopy,
  copied,
  onDownload,
  downloading,
  onDownloadAll,
  zipLoading,
  zipLabel = 'Download All (ZIP)',
  onPreview,
  onUnavailable,
  onLoaded,
  history,
  onSelectRecent,
  onClearHistory,
}) {
  const hasChannel =
    metadata?.channel && metadata.channel !== 'Channel information unavailable'
  const hasDuration = Boolean(metadata?.duration)
  const availableCount = thumbnails.filter((item) => item.available !== false).length

  return (
    <section
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8"
      aria-live="polite"
      aria-busy={loading}
    >
      {loading ? (
        <div className="space-y-6" aria-label="Loading thumbnail results">
          <div className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="skeleton-shimmer h-3 w-24 rounded-md" />
            <div className="skeleton-shimmer mt-3 h-6 w-2/3 max-w-md rounded-md" />
            <div className="skeleton-shimmer mt-3 h-3.5 w-48 rounded-md" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <article
                className="studio-card overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
                key={index}
              >
                <div className="skeleton-shimmer aspect-video w-full" />
                <div className="space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="skeleton-shimmer h-4 w-32 rounded" />
                      <div className="skeleton-shimmer h-3 w-20 rounded" />
                    </div>
                    <div className="skeleton-shimmer h-9 w-20 rounded-lg" />
                  </div>
                  <div className="flex gap-3">
                    <div className="skeleton-shimmer h-11 flex-1 rounded-xl" />
                    <div className="skeleton-shimmer h-11 w-28 rounded-xl" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : thumbnails.length > 0 ? (
        <div className="space-y-6">
          {/* Top Video Title Bar */}
          <div className="studio-card flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md sm:p-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
                Video Details
              </span>
              <h2
                className="studio-text-strong font-display mt-1.5 line-clamp-2 text-lg font-bold tracking-tight text-white sm:text-xl"
                title={metadata?.title || `YouTube video ${videoId}`}
              >
                {metadata?.title || `YouTube video ${videoId}`}
              </h2>
              <div className="studio-text-muted mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-400">
                {hasChannel && (
                  <span className="font-medium text-zinc-300">{metadata.channel}</span>
                )}
                {hasChannel && hasDuration && <span className="h-1 w-1 rounded-full bg-zinc-600" />}
                {hasDuration && <span>{metadata.duration}</span>}
                {(hasChannel || hasDuration) && (
                  <span className="h-1 w-1 rounded-full bg-zinc-600" />
                )}
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                  ID: {videoId}
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300">
                  {availableCount === thumbnails.length
                    ? `${thumbnails.length} sizes`
                    : `${availableCount} of ${thumbnails.length} available`}
                </span>
              </div>
            </div>

            <button
              className="studio-subtle-btn inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:border-[#FF0033]/50 hover:bg-[#FF0033]/15 disabled:cursor-not-allowed disabled:opacity-55"
              type="button"
              onClick={onDownloadAll}
              disabled={zipLoading || availableCount === 0}
            >
              {zipLoading ? (
                <>
                  <span className="studio-spinner" />
                  <span>Preparing ZIP…</span>
                </>
              ) : (
                <>
                  <Icon name="archive" size={16} className="text-rose-400" />
                  <span>{zipLabel}</span>
                </>
              )}
            </button>
          </div>

          {/* Spacious 2-Column Responsive Thumbnail Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {thumbnails.map((thumbnail) => (
              <ThumbnailCard
                key={`${thumbnail.quality}-${thumbnail.url}`}
                thumbnail={thumbnail}
                format={formats[thumbnail.quality] || 'JPG'}
                formatOptions={formatOptions}
                onFormatChange={(format) => onFormatChange(thumbnail.quality, format)}
                onCopy={onCopy}
                copied={copied === thumbnail.quality}
                onDownload={onDownload}
                downloading={downloading === thumbnail.quality}
                onPreview={(item) => onPreview({ ...item, url: apiUrl(item.url) })}
                onUnavailable={onUnavailable}
                onLoaded={onLoaded}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="studio-card flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center sm:flex-row sm:text-left">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#FF0033]/30 bg-[#FF0033]/10 text-[#FF0033]">
            <Icon name="play" size={22} />
          </div>
          <div>
            <h2 className="studio-text-strong font-display text-base font-bold text-white">
              Your HD YouTube thumbnails will appear here
            </h2>
            <p className="studio-text-body mt-1 text-sm text-zinc-400">
              Paste any standard video, youtu.be, or YouTube Shorts link above to inspect and
              download all available sizes.
            </p>
          </div>
        </div>
      )}

      {/* Sleek Recent Searches List */}
      <RecentLinks history={history} onSelect={onSelectRecent} onClear={onClearHistory} />
    </section>
  )
}

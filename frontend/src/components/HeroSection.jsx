import { Icon } from './Icons.jsx'

export function HeroSection({
  videoUrl,
  onVideoUrlChange,
  onSubmit,
  onPaste,
  onClear,
  loading,
  inlineError,
  urlInputRef,
}) {
  return (
    <section
      className="relative scroll-mt-24 px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-12 lg:px-8"
      id="home"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FF0033]/30 bg-[#FF0033]/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-rose-300">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033] shadow-[0_0_8px_#FF0033]" />
          <span>FREE ONLINE YOUTUBE THUMBNAIL GRABBER</span>
        </div>

        <h1 className="studio-text-strong font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
          Download YouTube Thumbnails in HD — with{' '}
          <span className="bg-gradient-to-r from-[#FF0033] via-rose-400 to-amber-300 bg-clip-text text-transparent">
            4K Upscale
          </span>
        </h1>

        <p className="studio-text-body mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          Grab original{' '}
          <strong className="studio-text-strong font-medium text-zinc-200">
            1280×720 maxresdefault
          </strong>{' '}
          HD, standard video, and{' '}
          <strong className="studio-text-strong font-medium text-zinc-200">
            YouTube Shorts thumbnails
          </strong>{' '}
          — or export a browser-rendered 4K Upscaled (3840×2160) version in JPG, PNG, WebP, or ZIP.
        </p>

        {/* High-Converting Glowing URL Input Bar */}
        <form className="relative mx-auto mt-8 max-w-2xl" onSubmit={onSubmit} noValidate>
          <div
            className="pointer-events-none absolute -inset-1 rounded-[22px] bg-gradient-to-r from-[#FF0033]/30 via-rose-500/20 to-amber-500/25 opacity-60 blur-lg transition-opacity duration-300 focus-within:opacity-100"
            aria-hidden="true"
          />

          <div className="studio-input-bar relative flex flex-col items-stretch gap-2 rounded-2xl border border-white/15 bg-zinc-950/90 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl transition-all focus-within:border-[#FF0033]/60 focus-within:ring-4 focus-within:ring-[#FF0033]/15 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="youtube-url">
              YouTube video URL
            </label>

            <div className="flex min-w-0 flex-1 items-center gap-2 pl-2.5 sm:pl-3">
              <span className="shrink-0 text-zinc-500">
                <Icon name="link" size={18} />
              </span>
              <input
                ref={urlInputRef}
                id="youtube-url"
                type="text"
                inputMode="url"
                placeholder="Paste a YouTube video, Shorts, or youtu.be link..."
                value={videoUrl}
                onChange={(event) => onVideoUrlChange(event.target.value)}
                autoComplete="url"
                aria-invalid={Boolean(inlineError)}
                aria-describedby={inlineError ? 'youtube-url-error' : undefined}
                required
                className="studio-text-strong h-12 w-full min-w-0 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none sm:text-[15px]"
              />

              {videoUrl && (
                <button
                  type="button"
                  onClick={onClear}
                  aria-label="Clear URL input"
                  title="Clear input"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                  <Icon name="close" size={15} />
                </button>
              )}

              <button
                className="studio-subtle-btn inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 text-xs font-semibold text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
                type="button"
                onClick={onPaste}
              >
                <Icon name="paste" size={14} />
                <span>Paste</span>
              </button>
            </div>

            <button
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-6 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(255,0,51,0.35)] transition hover:bg-[#e6002e] active:scale-[0.99] disabled:cursor-wait disabled:opacity-75 sm:min-w-[172px]"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="studio-spinner" />
                  <span>Fetching…</span>
                </>
              ) : (
                <>
                  <span>Get Thumbnails</span>
                  <Icon name="arrow" size={16} />
                </>
              )}
            </button>
          </div>

          {inlineError && (
            <div
              id="youtube-url-error"
              role="alert"
              className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-left text-xs leading-relaxed text-rose-200 backdrop-blur-md sm:text-sm"
            >
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-500/20 text-rose-300">
                <Icon name="close" size={12} />
              </span>
              <p>
                <strong className="font-bold tracking-wide text-rose-100 uppercase">
                  {inlineError.title}
                </strong>
                {' — '}
                {inlineError.message}
              </p>
            </div>
          )}
        </form>

        {/* Quick Capability Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="check" size={14} className="text-emerald-400" />
            Standard, youtu.be &amp; Shorts
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="check" size={14} className="text-emerald-400" />
            JPG, PNG &amp; WebP Export
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="check" size={14} className="text-emerald-400" />
            100% Free · No Sign-up
          </span>
        </div>
      </div>
    </section>
  )
}

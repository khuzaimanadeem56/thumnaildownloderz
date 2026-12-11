import { Icon } from './Icons.jsx'

export function HowItWorksSection() {
  return (
    <section
      className="studio-divider scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      id="how-it-works"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-rose-400 uppercase">
            How to Use
          </span>
          <h2 className="studio-text-strong font-display mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            How to Download a YouTube Thumbnail in 3 Steps
          </h2>
          <p className="studio-text-body mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            No extensions, no watermarks, and no sign-up required. Extract original HD video cover
            art directly from YouTube in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <article className="studio-card relative rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-[#FF0033]/40">
            <div className="mb-5 flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-xl border border-[#FF0033]/30 bg-[#FF0033]/15 text-rose-400">
                <Icon name="link" size={20} />
              </div>
              <span className="font-mono text-xs font-bold text-zinc-500">STEP 01</span>
            </div>
            <h3 className="studio-text-strong font-display text-lg font-bold text-white">
              Paste Your YouTube Link
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Copy any standard watch URL, <code className="text-rose-300">youtu.be</code> link, or
              YouTube Shorts link and paste it into the YouTube thumbnail downloader input bar.
            </p>
          </article>

          <article className="studio-card relative rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-amber-400/40">
            <div className="mb-5 flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                <Icon name="image" size={20} />
              </div>
              <span className="font-mono text-xs font-bold text-zinc-500">STEP 02</span>
            </div>
            <h3 className="studio-text-strong font-display text-lg font-bold text-white">
              Inspect Quality &amp; Pick Format
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Preview the full{' '}
              <strong className="studio-text-strong font-medium text-zinc-200">
                1280×720 maxresdefault
              </strong>{' '}
              HD frame alongside High, Medium, and Default sizes, then select JPG, PNG, or WebP.
            </p>
          </article>

          <article className="studio-card relative rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-emerald-400/40">
            <div className="mb-5 flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                <Icon name="download" size={20} />
              </div>
              <span className="font-mono text-xs font-bold text-zinc-500">STEP 03</span>
            </div>
            <h3 className="studio-text-strong font-display text-lg font-bold text-white">
              Download or Grab All as ZIP
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Save your chosen thumbnail instantly, copy the direct image URL, or export every
              available resolution in a single ZIP download.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

import { Icon } from './Icons.jsx'

export function FeaturesSection() {
  return (
    <section
      className="studio-divider scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      id="features"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            Creator-First Toolkit
          </span>
          <h2 className="studio-text-strong font-display mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Why Use Our YouTube Thumbnail Grabber?
          </h2>
          <p className="studio-text-body mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Built for YouTube creators, designers, and editors who need clean reference frames and
            fast multi-format exports without ad-heavy clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-[#FF0033]/40">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-[#FF0033]/30 bg-[#FF0033]/15 text-rose-400">
              <Icon name="bolt" size={20} />
            </div>
            <h3 className="studio-text-strong font-display text-base font-bold text-white">
              Full HD 1280×720 Grabs
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Download YouTube thumbnail HD originals directly from YouTube’s{' '}
              <code className="text-rose-300">maxresdefault</code> and HQ endpoints.
            </p>
          </article>

          <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-amber-400/40">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
              <Icon name="image" size={20} />
            </div>
            <h3 className="studio-text-strong font-display text-base font-bold text-white">
              JPG, PNG &amp; WebP Ready
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Convert any preview on the fly right in your browser—ideal for Figma mockups, blog
              embeds, and fast web pages.
            </p>
          </article>

          <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-emerald-400/40">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
              <Icon name="shield" size={20} />
            </div>
            <h3 className="studio-text-strong font-display text-base font-bold text-white">
              Private &amp; Zero Browser Storage
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              No sign-up and no saved browser storage. Nothing is written to localStorage or
              sessionStorage.
            </p>
          </article>

          <article className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-rose-400/40">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
              <Icon name="devices" size={20} />
            </div>
            <h3 className="studio-text-strong font-display text-base font-bold text-white">
              Videos &amp; Shorts on Any Screen
            </h3>
            <p className="studio-text-body mt-2 text-sm leading-relaxed text-zinc-400">
              Grab standard video or YouTube Shorts thumbnails effortlessly on desktop, tablet, or
              mobile browsers.
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

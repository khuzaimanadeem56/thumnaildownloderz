import { BrandWordmark } from './BrandWordmark.jsx'

const FOOTER_NAV_LINKS = [
  { href: '#how-it-works', label: 'How to Use' },
  { href: '#features', label: 'Features' },
  { href: '#blogs', label: 'Blog' },
  { href: '#faq', label: 'FAQ' },
]

const LEGAL_LINKS = [
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms of Service' },
  { key: 'dmca', label: 'DMCA' },
]

const STACK_BADGES = ['React', 'Tailwind CSS', 'Node.js']

export function Footer({ onOpenLegal }) {
  return (
    <footer className="studio-footer relative z-10 border-t border-white/10 bg-[#070709]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandWordmark href="#home" size="sm" />
            <p className="studio-text-muted text-xs leading-relaxed text-zinc-400">
              Free online YouTube thumbnail downloader for grabbing crisp 1280×720 HD video and
              Shorts covers in JPG, PNG, or WebP.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="studio-text-strong text-xs font-bold tracking-wider text-zinc-200 uppercase">
              Navigation
            </h3>
            {FOOTER_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                className="studio-text-muted text-xs text-zinc-400 transition hover:text-rose-300"
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="studio-text-strong text-xs font-bold tracking-wider text-zinc-200 uppercase">
              Built With
            </h3>
            <div className="flex flex-wrap gap-2">
              {STACK_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="studio-subtle-btn rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="studio-text-strong text-xs font-bold tracking-wider text-zinc-200 uppercase">
              Legal &amp; Trust
            </h3>
            {LEGAL_LINKS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onOpenLegal(item.key)}
                className="studio-text-muted w-fit text-left text-xs text-zinc-400 transition hover:text-rose-300"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="studio-divider mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Thumbly. All rights reserved.</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {LEGAL_LINKS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onOpenLegal(item.key)}
                className="text-zinc-500 transition hover:text-zinc-300"
              >
                {item.label}
              </button>
            ))}
            <a
              className="text-zinc-500 opacity-60 transition hover:text-zinc-300 hover:opacity-100"
              href="/admin/dashboard"
            >
              Admin
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}

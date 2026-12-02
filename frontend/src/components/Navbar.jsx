import { Icon } from './Icons.jsx'
import { BrandWordmark } from './BrandWordmark.jsx'

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How to Use' },
  { href: '#features', label: 'Features' },
  { href: '#blogs', label: 'Blogs' },
  { href: '#faq', label: 'FAQs' },
]

export function Navbar({
  theme,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onFocusUrlInput,
}) {
  return (
    <header className="studio-navbar sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandWordmark href="#home" />

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              className="studio-nav-link studio-text-body text-sm font-medium text-zinc-300 transition hover:text-white"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="studio-subtle-btn grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>

          <a
            className="hidden h-9 items-center gap-1.5 rounded-xl bg-[#FF0033] px-4 text-xs font-semibold text-white shadow-[0_4px_18px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e] sm:inline-flex"
            href="#home"
            onClick={onFocusUrlInput}
          >
            <span>Get Thumbnails</span>
            <Icon name="arrow" size={14} />
          </a>

          <button
            className="studio-subtle-btn grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-white/25 md:hidden"
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            <Icon name={mobileMenuOpen ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="studio-mobile-drawer border-t border-white/10 bg-[#09090B]/95 px-4 py-4 backdrop-blur-2xl md:hidden"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                className="studio-text-strong rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
                href={link.href}
                onClick={onCloseMobileMenu}
              >
                {link.label}
              </a>
            ))}
            <a
              className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-4 text-sm font-semibold text-white shadow-lg shadow-[#FF0033]/25"
              href="#home"
              onClick={() => {
                onCloseMobileMenu()
                onFocusUrlInput()
              }}
            >
              <span>Get Thumbnails</span>
              <Icon name="arrow" size={15} />
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

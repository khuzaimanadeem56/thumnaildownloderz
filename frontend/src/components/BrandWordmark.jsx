import { Icon } from './Icons.jsx'

export function BrandWordmark({ href = '#home', size = 'md' }) {
  const isSmall = size === 'sm'

  return (
    <a
      className={`studio-text-strong font-display inline-flex items-center gap-2.5 font-extrabold tracking-tight text-white no-underline ${
        isSmall ? 'text-lg' : 'text-xl'
      }`}
      href={href}
      aria-label="Thumbly home"
    >
      <span
        className={`grid place-items-center bg-gradient-to-br from-[#FF1E4B] via-[#FF0033] to-[#C40028] text-white ${
          isSmall
            ? 'h-7 w-7 rounded-lg'
            : 'h-8 w-8 rounded-xl shadow-[0_4px_16px_rgba(255,0,51,0.4)]'
        }`}
      >
        <Icon name="play" size={isSmall ? 14 : 16} />
      </span>
      <span>
        thumbly<span className="text-[#FF0033]">.</span>
      </span>
    </a>
  )
}

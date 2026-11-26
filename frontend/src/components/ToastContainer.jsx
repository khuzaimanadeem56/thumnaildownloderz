import { useEffect, useRef } from 'react'

const TOAST_STYLES = {
  success: {
    title: 'Success',
    container:
      'border-emerald-500/30 bg-zinc-900/95 text-zinc-100 shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_24px_rgba(16,185,129,0.12)]',
    iconWrap: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
    titleColor: 'text-emerald-300',
    bar: 'bg-gradient-to-r from-emerald-400 to-teal-400',
  },
  error: {
    title: 'Action needed',
    container:
      'border-[#FF0033]/35 bg-zinc-900/95 text-zinc-100 shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_24px_rgba(255,0,51,0.16)]',
    iconWrap: 'bg-[#FF0033]/15 text-rose-400 ring-1 ring-[#FF0033]/35',
    titleColor: 'text-rose-300',
    bar: 'bg-gradient-to-r from-[#FF0033] to-rose-400',
  },
  info: {
    title: 'Notice',
    container:
      'border-sky-500/30 bg-zinc-900/95 text-zinc-100 shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_24px_rgba(56,189,248,0.12)]',
    iconWrap: 'bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30',
    titleColor: 'text-sky-300',
    bar: 'bg-gradient-to-r from-sky-400 to-blue-400',
  },
}

function ToastIcon({ type }) {
  const shared = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  if (type === 'success') {
    return (
      <svg {...shared}>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 12.2 2.1 2.1 4.1-4.3" />
      </svg>
    )
  }

  if (type === 'error') {
    return (
      <svg {...shared}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5" />
        <path d="M12 16h.01" />
      </svg>
    )
  }

  return (
    <svg {...shared}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </svg>
  )
}

function ToastItem({ toast, onDismiss }) {
  const duration = toast.duration ?? 4200
  const timerRef = useRef(null)
  const remainingRef = useRef(duration)
  const startedAtRef = useRef(0)

  useEffect(() => {
    startedAtRef.current = Date.now()
    timerRef.current = window.setTimeout(() => {
      onDismiss(toast.id)
    }, remainingRef.current)

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [toast.id, onDismiss])

  function handleMouseEnter() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
      const elapsed = Date.now() - startedAtRef.current
      remainingRef.current = Math.max(400, remainingRef.current - elapsed)
    }
  }

  function handleMouseLeave() {
    startedAtRef.current = Date.now()
    timerRef.current = window.setTimeout(() => {
      onDismiss(toast.id)
    }, remainingRef.current)
  }

  const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info

  return (
    <div
      className={`toast-card pointer-events-auto relative overflow-hidden rounded-xl border backdrop-blur-xl ${style.container}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-start gap-3 px-4 py-3.5 pr-10">
        <span
          className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${style.iconWrap}`}
        >
          <ToastIcon type={toast.type} />
        </span>

        <div className="min-w-0 flex-1">
          <p className={`text-xs font-semibold uppercase tracking-wider ${style.titleColor}`}>
            {toast.title || style.title}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-zinc-200">{toast.message}</p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className="absolute top-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <svg
            width="15"
            height="15"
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

      <div className="h-[3px] w-full bg-white/[0.06]">
        <div
          className={`toast-progress h-full origin-left ${style.bar}`}
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  )
}

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div
      className="pointer-events-none fixed top-4 left-1/2 z-[1100] flex w-[calc(100vw-2rem)] max-w-[390px] -translate-x-1/2 flex-col gap-2.5 sm:top-20 sm:right-5 sm:left-auto sm:translate-x-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

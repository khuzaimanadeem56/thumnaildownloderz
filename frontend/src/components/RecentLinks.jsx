import { Icon } from './Icons.jsx'

export function RecentLinks({ history, onSelect, onClear }) {
  if (!history.length) return null

  return (
    <div className="studio-card mt-7 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="studio-divider flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <span className="studio-text-strong inline-flex items-center gap-2 text-sm font-semibold text-zinc-200">
          <Icon name="clock" size={16} className="text-rose-400" />
          Recent Searches
          <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
            {history.length}
          </span>
        </span>
        <button
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-rose-300"
          type="button"
          onClick={onClear}
        >
          Clear history
        </button>
      </div>
      <div className="divide-y divide-white/[0.06] p-2">
        {history.map((url) => (
          <button
            className="group flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.05]"
            type="button"
            key={url}
            onClick={() => onSelect(url)}
            title={url}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#FF0033]/15 text-[#FF0033]">
              <Icon name="play" size={12} />
            </span>
            <span className="studio-text-body min-w-0 flex-1 truncate font-mono text-xs text-zinc-300 group-hover:text-white">
              {url}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400 transition group-hover:text-rose-300">
              Load <Icon name="arrow" size={13} />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

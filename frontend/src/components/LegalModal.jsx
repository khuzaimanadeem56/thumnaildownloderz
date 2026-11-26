import { useEffect } from 'react'

const LEGAL_DOCS = {
  privacy: {
    badge: 'Legal · Privacy',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Handle',
        body: 'Thumbly does not require account registration, sign-in, or personal profile information to preview or download YouTube thumbnails. Submitted YouTube URLs are processed solely to fetch publicly available thumbnail metadata and image sizes.',
      },
      {
        heading: 'No Browser Storage',
        body: 'Thumbly does not save any data in your browser’s localStorage or sessionStorage. Your recent searches (up to 5 links) exist only in temporary page memory while your tab is open and disappear automatically when you refresh or close the page.',
      },
      {
        heading: 'Aggregate Usage Metrics & Third-Party Services',
        body: 'We record anonymous, aggregate daily totals (page visits, thumbnail searches, and downloads) to monitor service health and improve performance. Thumbnail images and metadata are retrieved from YouTube public endpoints. If advertising partners such as Google AdSense are enabled on this site, those partners may use cookies in accordance with their own privacy policies.',
      },
      {
        heading: 'Your Choices',
        body: 'You may clear browser storage or disable third-party cookies through your browser settings at any time without blocking core thumbnail downloads.',
      },
    ],
  },
  terms: {
    badge: 'Legal · Terms',
    title: 'Terms of Service',
    sections: [
      {
        heading: 'Service Scope',
        body: 'Thumbly is a free online utility that helps creators, designers, and researchers preview and download publicly accessible YouTube video thumbnails in JPG, PNG, WebP, or ZIP formats. Thumbly is an independent tool and is not affiliated with, endorsed by, or sponsored by YouTube or Google LLC.',
      },
      {
        heading: 'Acceptable Use & Intellectual Property',
        body: 'Downloading a thumbnail image does not grant copyright ownership or permission to reuse it commercially or publicly. All video thumbnails remain the intellectual property of their respective creators and rights holders. You are solely responsible for ensuring your use complies with applicable copyright laws and YouTube’s Terms of Service.',
      },
      {
        heading: 'Availability & Disclaimer',
        body: 'Thumbly is provided on an "as-is" and "as-available" basis without warranties of any kind. Available thumbnail resolutions depend entirely on what YouTube serves for a given public video.',
      },
    ],
  },
  dmca: {
    badge: 'Legal · Copyright',
    title: 'DMCA & Copyright Notice',
    sections: [
      {
        heading: 'No Media Hosting',
        body: 'Thumbly does not permanently host, archive, or re-publish YouTube videos or thumbnail image files on its servers. All thumbnail previews are fetched dynamically on demand from YouTube’s public image infrastructure.',
      },
      {
        heading: 'Copyright Ownership',
        body: 'All YouTube video titles, channel names, and thumbnail graphics belong exclusively to their original creators or copyright owners. Users must obtain permission or rely on applicable fair-use rights before republishing any downloaded artwork.',
      },
      {
        heading: 'Takedown Requests',
        body: 'Because thumbnail images originate directly from YouTube, removing or updating a thumbnail on YouTube automatically updates or removes it from Thumbly. Rights holders seeking removal of copyrighted YouTube media should submit a copyright takedown notice directly through YouTube’s official Copyright Management process. For concerns regarding site-authored blog articles on Thumbly, please contact the site administrator.',
      },
    ],
  },
}

export function LegalModal({ docKey, onClose }) {
  const doc = docKey ? LEGAL_DOCS[docKey] : null

  useEffect(() => {
    if (!doc) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [doc, onClose])

  if (!doc) return null

  return (
    <div
      className="modal-backdrop-anim fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="modal-panel-anim relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
              {doc.badge}
            </span>
            <h2
              id="legal-modal-title"
              className="font-display mt-1 text-2xl font-extrabold tracking-tight text-white"
            >
              {doc.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${doc.title}`}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              width="17"
              height="17"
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

        <div className="space-y-5 text-sm leading-relaxed text-zinc-300">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="font-display text-base font-bold text-white">{section.heading}</h3>
              <p className="mt-1.5 text-zinc-400">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-end border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white transition hover:bg-[#e6002e]"
          >
            Close
          </button>
        </div>
      </section>
    </div>
  )
}

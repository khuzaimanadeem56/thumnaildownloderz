import { Icon } from './Icons.jsx'

const FAQS = [
    {
        question: 'How do I download a YouTube thumbnail in HD?',
        answer:
            'Paste any standard YouTube video, youtu.be, or YouTube Shorts link into the search bar above and click Get Thumbnails. Preview every available resolution including 1280×720 maxresdefault HD, choose JPG, PNG, or WebP, and save one image or bundle every size into a ZIP.',
    },
    {
        question: 'Which YouTube links work with this thumbnail grabber?',
        answer:
            'Our free online thumbnail grabber supports standard youtube.com/watch URLs, shortened youtu.be links, YouTube Shorts thumbnails, embed links, live links, and YouTube Studio video links as long as the video is public.',
    },
    {
        question: 'Why is the 1280×720 maxresdefault thumbnail unavailable on some videos?',
        answer:
            'YouTube only generates a 1280×720 maxresdefault image when a creator uploads a custom HD thumbnail or a high-definition video. Older or lower-resolution uploads may only offer High, Medium, or Default thumbnail sizes.',
    },
    {
        question: 'Does YouTube provide original 4K thumbnails, and how does 4K Upscale work?',
        answer:
            'No — YouTube does not serve native 4K thumbnails. Even for 4K videos, the largest original thumbnail YouTube provides is 1280×720 (maxresdefault). Our 4K Upscaled (3840×2160) option takes the highest available HD thumbnail and upscales it directly in your browser onto a 3840×2160 canvas using high-quality smoothing, then exports it in JPG, PNG, or WebP.',
    },
    {
        question: 'Can I save YouTube thumbnails as PNG or WebP?',
        answer:
            'Yes. Select JPG, PNG, or WebP directly on any thumbnail card before downloading. Conversion runs instantly in your browser so the original YouTube thumbnail stays sharp and ready for Photoshop, Figma, or web publishing.',
    },
    {
        question: 'Is this YouTube thumbnail downloader free and does it store my history?',
        answer:
            'Thumbly is completely free with no account, no watermarks, and no software install. Nothing is saved to localStorage or sessionStorage—recent searches stay only in temporary page memory until you refresh or close the tab.',
    },
]

export function FaqSection() {
    return (
        <section
            className="studio-divider scroll-mt-24 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
            id="faq"
        >
            <div className="mx-auto max-w-3xl">
                <div className="mb-10 text-center">
                    <span className="text-xs font-bold tracking-widest text-rose-400 uppercase">
                        Frequently Asked Questions
                    </span>
                    <h2 className="studio-text-strong font-display mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                        YouTube Thumbnail Downloader FAQ
                    </h2>
                    <p className="studio-text-body mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                        Everything you need to know about grabbing HD YouTube thumbnails, Shorts previews, and
                        supported export formats.
                    </p>
                </div>

                <div className="space-y-3">
                    {FAQS.map(({ question, answer }) => (
                        <details
                            className="faq-accordion-item studio-card group rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-white/20 open:border-[#FF0033]/35"
                            key={question}
                        >
                            <summary className="studio-text-strong flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-white sm:px-6 sm:py-5 sm:text-[15px]">
                                <span>{question}</span>
                                <Icon
                                    name="chevron"
                                    size={18}
                                    className="faq-chevron-icon shrink-0 text-zinc-400 transition-transform duration-200"
                                />
                            </summary>
                            <p className="studio-text-body px-5 pb-5 text-sm leading-relaxed text-zinc-400 sm:px-6">
                                {answer}
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    )
}


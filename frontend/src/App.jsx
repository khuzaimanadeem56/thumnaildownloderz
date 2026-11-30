import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest, apiUrl } from './lib/api.js'
import { Icon } from './components/Icons.jsx'
import { BrandWordmark } from './components/BrandWordmark.jsx'
import { ThumbnailCard } from './components/ThumbnailCard.jsx'
import { RecentLinks } from './components/RecentLinks.jsx'
import { BlogModal, BlogSection } from './components/BlogSection.jsx'
import { FaqSection } from './components/FaqSection.jsx'
import { ToastContainer } from './components/ToastContainer.jsx'
import { LegalModal } from './components/LegalModal.jsx'
import { BackToTopButton } from './components/BackToTopButton.jsx'
import './App.css'

const HISTORY_LIMIT = 5
const FORMATS = {
  JPG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
}
const FORMAT_OPTIONS = Object.keys(FORMATS)

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/
const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])
const YOUTU_BE_HOSTS = new Set(['youtu.be', 'www.youtu.be'])
const THUMBNAIL_IMAGE_HOSTS = new Set([
  'img.youtube.com',
  'i.ytimg.com',
  'i1.ytimg.com',
  'i2.ytimg.com',
  'i3.ytimg.com',
  'i4.ytimg.com',
])

function parseYouTubeUrl(rawInput) {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { error: 'Paste a YouTube video link to get started.' }
  }

  let candidateUrl =
    trimmed.match(/https?:\/\/[^\s<>'"]+/i)?.[0]?.replace(/[),.;]+$/, '') || trimmed
  if (
    !/^https?:\/\//i.test(candidateUrl) &&
    (/^(?:www\.|m\.|music\.|studio\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(
      candidateUrl,
    ) ||
      /^(?:img\.youtube\.com|i[1-4]?\.ytimg\.com)\//i.test(candidateUrl))
  ) {
    candidateUrl = `https://${candidateUrl}`
  }

  let parsedUrl
  try {
    parsedUrl = new URL(candidateUrl)
  } catch {
    return { error: 'Enter a valid YouTube video, youtu.be, or Shorts URL.' }
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return { error: 'Enter a valid YouTube video, youtu.be, or Shorts URL.' }
  }

  const hostname = parsedUrl.hostname.toLowerCase()
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/'
  let videoId = null

  if (YOUTU_BE_HOSTS.has(hostname)) {
    videoId = pathname.match(/^\/([a-zA-Z0-9_-]{11})$/)?.[1] || null
  } else if (hostname === 'studio.youtube.com') {
    videoId = pathname.match(/^\/video\/([a-zA-Z0-9_-]{11})(?:\/|$)/)?.[1] || null
  } else if (THUMBNAIL_IMAGE_HOSTS.has(hostname)) {
    videoId = pathname.match(/^\/(?:vi|vi_webp)\/([a-zA-Z0-9_-]{11})(?:\/|$)/)?.[1] || null
  } else if (YOUTUBE_HOSTS.has(hostname)) {
    if (pathname === '/watch') {
      videoId = parsedUrl.searchParams.get('v')?.trim() || null
    } else if (pathname === '/attribution_link') {
      const nestedPath = parsedUrl.searchParams.get('u')
      if (nestedPath) {
        return parseYouTubeUrl(
          `https://www.youtube.com${nestedPath.startsWith('/') ? '' : '/'}${nestedPath}`,
        )
      }
    } else if (pathname === '/playlist') {
      return {
        error:
          'Playlist links do not point to a single video. Open a video from the playlist and paste its link.',
      }
    } else if (/^\/(?:@|channel\/|c\/|user\/)/.test(pathname)) {
      return {
        error:
          'Channel links do not have a single video thumbnail. Paste a specific YouTube video or Shorts link.',
      }
    } else {
      videoId =
        pathname.match(/^\/(?:shorts|embed|live|v|e)\/([a-zA-Z0-9_-]{11})$/)?.[1] || null
    }
  }

  if (!videoId || !VIDEO_ID_PATTERN.test(videoId)) {
    return { error: 'Enter a valid YouTube video, youtu.be, or Shorts URL.' }
  }

  return {
    videoId,
    normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`,
  }
}

function formatBlob(sourceBlob, format) {
  if (format === 'JPG') return Promise.resolve(sourceBlob)

  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(sourceBlob)
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) {
        URL.revokeObjectURL(sourceUrl)
        reject(new Error('Image conversion is not supported by this browser.'))
        return
      }
      context.drawImage(image, 0, 0)
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(sourceUrl)
        if (blob) resolve(blob)
        else reject(new Error(`Could not convert this image to ${format}.`))
      }, FORMATS[format])
    }
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl)
      reject(new Error('Could not decode this thumbnail image.'))
    }
    image.src = sourceUrl
  })
}

function downloadBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

function makeZip(files) {
  const encoder = new TextEncoder()
  const crcTable = Array.from({ length: 256 }, (_, index) => {
    let value = index
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    return value >>> 0
  })
  const crc32 = (data) => {
    let crc = 0xffffffff
    for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
  }
  const localParts = []
  const centralParts = []
  let offset = 0
  const write16 = (view, at, value) => view.setUint16(at, value, true)
  const write32 = (view, at, value) => view.setUint32(at, value, true)

  for (const file of files) {
    const name = encoder.encode(file.name)
    const checksum = crc32(file.data)
    const localHeader = new Uint8Array(30 + name.length)
    const localView = new DataView(localHeader.buffer)
    write32(localView, 0, 0x04034b50)
    write16(localView, 4, 20)
    write16(localView, 6, 0x0800)
    write16(localView, 8, 0)
    write32(localView, 14, checksum)
    write32(localView, 18, file.data.length)
    write32(localView, 22, file.data.length)
    write16(localView, 26, name.length)
    localHeader.set(name, 30)
    localParts.push(localHeader, file.data)

    const centralHeader = new Uint8Array(46 + name.length)
    const centralView = new DataView(centralHeader.buffer)
    write32(centralView, 0, 0x02014b50)
    write16(centralView, 4, 20)
    write16(centralView, 6, 20)
    write16(centralView, 8, 0x0800)
    write16(centralView, 10, 0)
    write32(centralView, 16, checksum)
    write32(centralView, 20, file.data.length)
    write32(centralView, 24, file.data.length)
    write16(centralView, 28, name.length)
    write32(centralView, 42, offset)
    centralHeader.set(name, 46)
    centralParts.push(centralHeader)
    offset += localHeader.length + file.data.length
  }

  const centralSize = centralParts.reduce((size, part) => size + part.length, 0)
  const endRecord = new Uint8Array(22)
  const endView = new DataView(endRecord.buffer)
  write32(endView, 0, 0x06054b50)
  write16(endView, 8, files.length)
  write16(endView, 10, files.length)
  write32(endView, 12, centralSize)
  write32(endView, 16, offset)
  return new Blob([...localParts, ...centralParts, endRecord], {
    type: 'application/zip',
  })
}

function App() {
  const [videoUrl, setVideoUrl] = useState('')
  const [thumbnails, setThumbnails] = useState([])
  const [videoId, setVideoId] = useState('')
  const [metadata, setMetadata] = useState(null)
  const [history, setHistory] = useState([])
  const [formats, setFormats] = useState({})
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState('')
  const [copied, setCopied] = useState('')
  const [zipLoading, setZipLoading] = useState(false)
  const [preview, setPreview] = useState(null)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [siteConfig, setSiteConfig] = useState(null)
  const [blogs, setBlogs] = useState([])
  const [blogsLoading, setBlogsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeBlog, setActiveBlog] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState('dark')
  const [toasts, setToasts] = useState([])
  const [activeLegalDoc, setActiveLegalDoc] = useState(null)

  const visitRecorded = useRef(false)
  const toastCounter = useRef(0)
  const urlInputRef = useRef(null)

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const notify = useCallback((text, type = 'info', title) => {
    setMessage(text)
    setMessageType(type)
    if (!text) return
    toastCounter.current += 1
    const id = toastCounter.current
    setToasts((current) => [
      ...current.slice(-2),
      { id, message: text, type, title, duration: type === 'error' ? 5000 : 4000 },
    ])
  }, [])

  useEffect(() => {
    if (!visitRecorded.current) {
      visitRecorded.current = true
      apiRequest('/analytics/visit', { method: 'POST' }).catch((error) => {
        console.error('Could not record site visit:', error)
      })
    }
    let mounted = true
    apiRequest('/site-config')
      .then(({ config }) => {
        if (!mounted) return
        setSiteConfig(config)
        if (config.seo?.title) document.title = config.seo.title
        if (config.seo?.description) {
          document
            .querySelector('meta[name="description"]')
            ?.setAttribute('content', config.seo.description)
        }
        if (config.seo?.keywords) {
          let keywords = document.querySelector('meta[name="keywords"]')
          if (!keywords) {
            keywords = document.createElement('meta')
            keywords.name = 'keywords'
            document.head.appendChild(keywords)
          }
          keywords.content = config.seo.keywords
        }
      })
      .catch((error) => {
        console.error('Could not load public site settings:', error)
      })

    apiRequest('/blogs')
      .then((data) => {
        if (!mounted) return
        if (Array.isArray(data?.blogs)) {
          setBlogs(data.blogs)
        }
        setBlogsLoading(false)
      })
      .catch((error) => {
        if (!mounted) return
        console.error('Could not load public blogs:', error)
        setBlogsLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  useEffect(() => {
    if (!activeBlog) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActiveBlog(null)
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [activeBlog])

  useEffect(() => {
    if (!preview) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown', onKeyDown)
    document.body.classList.add('modal-open')
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.classList.remove('modal-open')
    }
  }, [preview])

  function saveToHistory(url) {
    const nextHistory = [url, ...history.filter((item) => item !== url)].slice(
      0,
      HISTORY_LIMIT,
    )
    setHistory(nextHistory)
  }

  async function fetchThumbnails(event) {
    event.preventDefault()
    if (loading) return

    const parsed = parseYouTubeUrl(videoUrl)
    if (parsed.error) {
      notify(parsed.error, 'error', 'Invalid link')
      urlInputRef.current?.focus()
      return
    }

    const submittedUrl = parsed.normalizedUrl
    setLoading(true)
    setMessage('')
    setCopied('')
    try {
      const result = await apiRequest('/thumbnails', {
        method: 'POST',
        body: JSON.stringify({ url: submittedUrl }),
      })
      if (!Array.isArray(result.thumbnails) || typeof result.videoId !== 'string') {
        throw new Error('The thumbnail service returned an invalid response.')
      }

      setThumbnails(result.thumbnails)
      setVideoId(result.videoId)
      setMetadata(result.metadata || null)
      setFormats({})
      saveToHistory(videoUrl.trim() || submittedUrl)
      notify(
        'All available YouTube thumbnail sizes are ready to preview and download.',
        'success',
        'Thumbnails fetched',
      )
    } catch (error) {
      setThumbnails([])
      setVideoId('')
      setMetadata(null)
      notify(
        error instanceof TypeError
          ? 'Could not reach the thumbnail service. Check that the backend is running.'
          : error.message,
        'error',
        'Fetch failed',
      )
    } finally {
      setLoading(false)
    }
  }

  async function pasteFromClipboard() {
    setMessage('')
    try {
      const clipboardText = (await navigator.clipboard.readText()).trim()
      if (!clipboardText) {
        notify('Your clipboard is empty. Copy a YouTube link first.', 'info', 'Clipboard empty')
        return
      }
      setVideoUrl(clipboardText)
      notify('YouTube link pasted from clipboard.', 'success', 'Link pasted')
      urlInputRef.current?.focus()
    } catch {
      notify(
        'Clipboard access is unavailable. Paste the link manually into the field.',
        'error',
        'Clipboard unavailable',
      )
    }
  }

  function clearInput() {
    setVideoUrl('')
    notify('URL input cleared.', 'info', 'Cleared')
    urlInputRef.current?.focus()
  }

  async function copyThumbnailUrl(thumbnail) {
    try {
      await navigator.clipboard.writeText(apiUrl(thumbnail.url))
      setCopied(thumbnail.quality)
      notify(`${thumbnail.label} image URL copied to clipboard.`, 'success', 'URL copied')
    } catch {
      notify(
        'Could not access the clipboard. Check your browser permissions.',
        'error',
        'Copy failed',
      )
    }
  }

  async function getImageBlob(thumbnail, format) {
    const response = await fetch(apiUrl(thumbnail.url))
    if (!response.ok) throw new Error(`${thumbnail.label} is not available to download.`)
    return formatBlob(await response.blob(), format)
  }

  async function downloadThumbnail(thumbnail) {
    const format = formats[thumbnail.quality] || 'JPG'
    setDownloading(thumbnail.quality)
    setMessage('')
    try {
      const blob = await getImageBlob(thumbnail, format)
      downloadBlob(blob, `youtube-${videoId}-${thumbnail.quality}.${format.toLowerCase()}`)
      notify(`${thumbnail.label} download started as ${format}.`, 'success', 'Download started')
      try {
        await apiRequest('/analytics/download', { method: 'POST' })
      } catch (error) {
        notify(
          `Download completed, but analytics could not be recorded: ${error.message}`,
          'error',
          'Analytics warning',
        )
      }
    } catch (error) {
      notify(
        error instanceof TypeError
          ? 'The image host blocked this download. Try copying the image URL.'
          : error.message,
        'error',
        'Download failed',
      )
    } finally {
      setDownloading('')
    }
  }

  async function downloadAll() {
    setZipLoading(true)
    setMessage('')
    try {
      const files = await Promise.all(
        thumbnails.map(async (thumbnail) => {
          const format = formats[thumbnail.quality] || 'JPG'
          const blob = await getImageBlob(thumbnail, format)
          return {
            name: `${thumbnail.quality}-${thumbnail.resolution.replaceAll(' × ', 'x')}.${format.toLowerCase()}`,
            data: new Uint8Array(await blob.arrayBuffer()),
          }
        }),
      )
      downloadBlob(makeZip(files), `youtube-${videoId}-thumbnails.zip`)
      notify('ZIP archive download started with all available qualities.', 'success', 'ZIP ready')
      try {
        await Promise.all(files.map(() => apiRequest('/analytics/download', { method: 'POST' })))
      } catch (error) {
        notify(
          `ZIP downloaded, but analytics could not be recorded: ${error.message}`,
          'error',
          'Analytics warning',
        )
      }
    } catch (error) {
      notify(
        error instanceof TypeError
          ? 'The image host blocked one or more downloads. Try downloading each quality separately.'
          : error.message,
        'error',
        'ZIP failed',
      )
    } finally {
      setZipLoading(false)
    }
  }

  function clearHistory() {
    setHistory([])
    notify('Recent searches cleared.', 'info', 'History cleared')
  }

  function selectRecentSearch(url) {
    setVideoUrl(url)
    notify(
      'Loaded link from recent searches. Click Get Thumbnails to fetch.',
      'info',
      'Recent link loaded',
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
    urlInputRef.current?.focus({ preventScroll: true })
  }

  const hasChannel =
    metadata?.channel && metadata.channel !== 'Channel information unavailable'
  const hasDuration = Boolean(metadata?.duration)

  return (
    <div
      className="app-shell studio-bg relative min-h-screen overflow-x-clip text-zinc-100"
      data-theme={theme}
      data-last-status={message ? messageType : undefined}
    >
      {/* Toast Notification System */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Subtle architectural grid background */}
      <div
        className="studio-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[560px]"
        aria-hidden="true"
      />

      {siteConfig?.announcement?.enabled && siteConfig.announcement.text && (
        <aside className="announcement-banner relative z-50" role="status">
          {siteConfig.announcement.text}
        </aside>
      )}

      {/* Sticky Glassmorphic Navbar */}
      <header className="studio-navbar sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandWordmark href="#home" />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <a
              className="studio-nav-link studio-text-body text-sm font-medium text-zinc-300 transition hover:text-white"
              href="#how-it-works"
            >
              How to Use
            </a>
            <a
              className="studio-nav-link studio-text-body text-sm font-medium text-zinc-300 transition hover:text-white"
              href="#features"
            >
              Features
            </a>
            <a
              className="studio-nav-link studio-text-body text-sm font-medium text-zinc-300 transition hover:text-white"
              href="#blogs"
            >
              Blogs
            </a>
            <a
              className="studio-nav-link studio-text-body text-sm font-medium text-zinc-300 transition hover:text-white"
              href="#faq"
            >
              FAQS
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="studio-subtle-btn grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
            </button>

            <a
              className="hidden h-9 items-center gap-1.5 rounded-xl bg-[#FF0033] px-4 text-xs font-semibold text-white shadow-[0_4px_18px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e] sm:inline-flex"
              href="#home"
              onClick={() => urlInputRef.current?.focus()}
            >
              <span>Get Thumbnails</span>
              <Icon name="arrow" size={14} />
            </a>

            <button
              className="studio-subtle-btn grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-white/25 md:hidden"
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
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
              <a
                className="studio-text-strong rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
              >
                How to Use
              </a>
              <a
                className="studio-text-strong rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                className="studio-text-strong rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
                href="#blogs"
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </a>
              <a
                className="studio-text-strong rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.06]"
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </a>
              <a
                className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-4 text-sm font-semibold text-white shadow-lg shadow-[#FF0033]/25"
                href="#home"
                onClick={() => {
                  setMobileMenuOpen(false)
                  urlInputRef.current?.focus()
                }}
              >
                <span>Get Thumbnails</span>
                <Icon name="arrow" size={15} />
              </a>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section
          className="relative px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-12 lg:px-8"
          id="home"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#FF0033]/30 bg-[#FF0033]/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033] shadow-[0_0_8px_#FF0033]" />
              <span>FREE ONLINE YOUTUBE THUMBNAIL GRABBER</span>
            </div>

            <h1 className="studio-text-strong font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Download YouTube Thumbnails in{' '}
              <span className="bg-gradient-to-r from-[#FF0033] via-rose-400 to-amber-300 bg-clip-text text-transparent">
                HD &amp; 4K
              </span>
            </h1>

            <p className="studio-text-body mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Grab crisp{' '}
              <strong className="studio-text-strong font-medium text-zinc-200">
                1280×720 maxresdefault
              </strong>
              , standard video, and{' '}
              <strong className="studio-text-strong font-medium text-zinc-200">
                YouTube Shorts thumbnails
              </strong>{' '}
              in seconds. Preview every resolution and export instantly as JPG, PNG, WebP, or ZIP.
            </p>

            {/* High-Converting Glowing URL Input Bar */}
            <form
              className="relative mx-auto mt-8 max-w-2xl"
              onSubmit={fetchThumbnails}
              noValidate
            >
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
                    onChange={(event) => setVideoUrl(event.target.value)}
                    autoComplete="url"
                    required
                    className="studio-text-strong h-12 w-full min-w-0 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none sm:text-[15px]"
                  />

                  {videoUrl && (
                    <button
                      type="button"
                      onClick={clearInput}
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
                    onClick={pasteFromClipboard}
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

        {/* Thumbnail Results Section */}
        <section
          className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8"
          aria-live="polite"
          aria-busy={loading}
        >
          {loading ? (
            <div className="space-y-6" aria-label="Loading thumbnail results">
              <div className="studio-card rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <div className="skeleton-shimmer h-3 w-24 rounded-md" />
                <div className="skeleton-shimmer mt-3 h-6 w-2/3 max-w-md rounded-md" />
                <div className="skeleton-shimmer mt-3 h-3.5 w-48 rounded-md" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <article
                    className="studio-card overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
                    key={index}
                  >
                    <div className="skeleton-shimmer aspect-video w-full" />
                    <div className="space-y-4 p-5">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="skeleton-shimmer h-4 w-32 rounded" />
                          <div className="skeleton-shimmer h-3 w-20 rounded" />
                        </div>
                        <div className="skeleton-shimmer h-9 w-20 rounded-lg" />
                      </div>
                      <div className="flex gap-3">
                        <div className="skeleton-shimmer h-11 flex-1 rounded-xl" />
                        <div className="skeleton-shimmer h-11 w-28 rounded-xl" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : thumbnails.length > 0 ? (
            <div className="space-y-6">
              {/* Top Video Title Bar */}
              <div className="studio-card flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md sm:p-6 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
                    Video Details
                  </span>
                  <h2
                    className="studio-text-strong font-display mt-1.5 line-clamp-2 text-lg font-bold tracking-tight text-white sm:text-xl"
                    title={metadata?.title || `YouTube video ${videoId}`}
                  >
                    {metadata?.title || `YouTube video ${videoId}`}
                  </h2>
                  <div className="studio-text-muted mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-400">
                    {hasChannel && (
                      <span className="font-medium text-zinc-300">{metadata.channel}</span>
                    )}
                    {hasChannel && hasDuration && <span className="h-1 w-1 rounded-full bg-zinc-600" />}
                    {hasDuration && <span>{metadata.duration}</span>}
                    {(hasChannel || hasDuration) && (
                      <span className="h-1 w-1 rounded-full bg-zinc-600" />
                    )}
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                      ID: {videoId}
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300">
                      {thumbnails.length} qualities
                    </span>
                  </div>
                </div>

                <button
                  className="studio-subtle-btn inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold text-white transition hover:border-[#FF0033]/50 hover:bg-[#FF0033]/15 disabled:cursor-wait disabled:opacity-65"
                  type="button"
                  onClick={downloadAll}
                  disabled={zipLoading}
                >
                  {zipLoading ? (
                    <>
                      <span className="studio-spinner" />
                      <span>Preparing ZIP…</span>
                    </>
                  ) : (
                    <>
                      <Icon name="archive" size={16} className="text-rose-400" />
                      <span>Download All (ZIP)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Spacious 2-Column Responsive Thumbnail Grid */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {thumbnails.map((thumbnail) => (
                  <ThumbnailCard
                    key={`${thumbnail.quality}-${thumbnail.url}`}
                    thumbnail={thumbnail}
                    format={formats[thumbnail.quality] || 'JPG'}
                    formatOptions={FORMAT_OPTIONS}
                    onFormatChange={(format) =>
                      setFormats((current) => ({ ...current, [thumbnail.quality]: format }))
                    }
                    onCopy={copyThumbnailUrl}
                    copied={copied === thumbnail.quality}
                    onDownload={downloadThumbnail}
                    downloading={downloading === thumbnail.quality}
                    onPreview={(item) => setPreview({ ...item, url: apiUrl(item.url) })}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="studio-card flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center sm:flex-row sm:text-left">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#FF0033]/30 bg-[#FF0033]/10 text-[#FF0033]">
                <Icon name="play" size={22} />
              </div>
              <div>
                <h2 className="studio-text-strong font-display text-base font-bold text-white">
                  Your HD YouTube thumbnails will appear here
                </h2>
                <p className="studio-text-body mt-1 text-sm text-zinc-400">
                  Paste any standard video, youtu.be, or YouTube Shorts link above to inspect and
                  download all available sizes.
                </p>
              </div>
            </div>
          )}

          {/* Sleek Recent Searches List */}
          <RecentLinks
            history={history}
            onSelect={selectRecentSearch}
            onClear={clearHistory}
          />
        </section>

        {/* How It Works (3 Steps) */}
        <section
          className="studio-divider border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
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
                No extensions, no watermarks, and no sign-up required. Extract original HD video
                cover art directly from YouTube in seconds.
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
                  Copy any standard watch URL, <code className="text-rose-300">youtu.be</code>{' '}
                  link, or YouTube Shorts link and paste it into the YouTube thumbnail downloader
                  input bar.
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

        {/* Features Section */}
        <section
          className="studio-divider border-t border-white/10 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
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
                Built for YouTube creators, designers, and editors who need clean reference frames
                and fast multi-format exports without ad-heavy clutter.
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
                  Convert any preview on the fly right in your browser—ideal for Figma mockups,
                  blog embeds, and fast web pages.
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
                  Grab standard video or YouTube Shorts thumbnails effortlessly on desktop, tablet,
                  or mobile browsers.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Blog Section */}
        <BlogSection
          blogs={blogs}
          blogsLoading={blogsLoading}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectBlog={setActiveBlog}
        />

        {/* FAQ Section */}
        <FaqSection />
      </main>

      {/* Footer */}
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
              <a
                className="studio-text-muted text-xs text-zinc-400 transition hover:text-rose-300"
                href="#how-it-works"
              >
                How to Use
              </a>
              <a
                className="studio-text-muted text-xs text-zinc-400 transition hover:text-rose-300"
                href="#features"
              >
                Features
              </a>
              <a
                className="studio-text-muted text-xs text-zinc-400 transition hover:text-rose-300"
                href="#blogs"
              >
                Blog
              </a>
              <a
                className="studio-text-muted text-xs text-zinc-400 transition hover:text-rose-300"
                href="#faq"
              >
                FAQ
              </a>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="studio-text-strong text-xs font-bold tracking-wider text-zinc-200 uppercase">
                Built With
              </h3>
              <div className="flex flex-wrap gap-2">
                <span className="studio-subtle-btn rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                  React
                </span>
                <span className="studio-subtle-btn rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                  Tailwind CSS
                </span>
                <span className="studio-subtle-btn rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                  Node.js
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="studio-text-strong text-xs font-bold tracking-wider text-zinc-200 uppercase">
                Legal &amp; Trust
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('privacy')}
                className="studio-text-muted w-fit text-left text-xs text-zinc-400 transition hover:text-rose-300"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('terms')}
                className="studio-text-muted w-fit text-left text-xs text-zinc-400 transition hover:text-rose-300"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('dmca')}
                className="studio-text-muted w-fit text-left text-xs text-zinc-400 transition hover:text-rose-300"
              >
                DMCA
              </button>
            </div>
          </div>

          <div className="studio-divider mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Thumbly. All rights reserved.</span>
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => setActiveLegalDoc('privacy')}
                className="text-zinc-500 transition hover:text-zinc-300"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('terms')}
                className="text-zinc-500 transition hover:text-zinc-300"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('dmca')}
                className="text-zinc-500 transition hover:text-zinc-300"
              >
                DMCA
              </button>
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

      <BackToTopButton />

      {activeLegalDoc && (
        <LegalModal docKey={activeLegalDoc} onClose={() => setActiveLegalDoc(null)} />
      )}

      {activeBlog && <BlogModal blog={activeBlog} onClose={() => setActiveBlog(null)} />}

      {/* Lightbox Image Preview Modal */}
      {preview && (
        <div
          className="modal-backdrop-anim fixed inset-0 z-[1000] grid place-items-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreview(null)
          }}
        >
          <section
            className="modal-panel-anim w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-[0_30px_100px_rgba(0,0,0,0.75)]"
            role="dialog"
            aria-modal="true"
            aria-label={`${preview.label} thumbnail preview`}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div>
                <span className="block text-[10px] font-bold tracking-widest text-rose-400 uppercase">
                  Thumbnail Preview
                </span>
                <h2 className="font-display text-base font-bold text-white">{preview.label}</h2>
              </div>
              <button
                className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-200 transition hover:bg-white/10 hover:text-white"
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close preview"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <img
              src={preview.url}
              alt={`${preview.label} thumbnail preview`}
              className="block max-h-[70vh] w-full bg-[#050507] object-contain"
            />
            <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-3 text-xs text-zinc-400">
              <span className="shrink-0 font-mono text-zinc-300">{preview.resolution}</span>
              <span className="min-w-0 truncate">{metadata?.title || videoId}</span>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default App

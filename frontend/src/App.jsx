import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest, apiUrl } from './lib/api.js'
import { parseYouTubeUrl } from './lib/youtube.js'
import { FORMAT_OPTIONS, downloadBlob, formatBlob, makeZip } from './lib/media.js'
import { Navbar } from './components/Navbar.jsx'
import { HeroSection } from './components/HeroSection.jsx'
import { ResultsSection } from './components/ResultsSection.jsx'
import { HowItWorksSection } from './components/HowItWorksSection.jsx'
import { FeaturesSection } from './components/FeaturesSection.jsx'
import { BlogModal, BlogSection } from './components/BlogSection.jsx'
import { FaqSection } from './components/FaqSection.jsx'
import { Footer } from './components/Footer.jsx'
import { PreviewLightbox } from './components/PreviewLightbox.jsx'
import { ToastContainer } from './components/ToastContainer.jsx'
import { LegalModal } from './components/LegalModal.jsx'
import { BackToTopButton } from './components/BackToTopButton.jsx'
import './App.css'

const HISTORY_LIMIT = 5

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

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((open) => !open)
  }, [])

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  const focusUrlInput = useCallback(() => {
    urlInputRef.current?.focus()
  }, [])

  const handleFormatChange = useCallback((quality, format) => {
    setFormats((current) => ({ ...current, [quality]: format }))
  }, [])

  const closePreview = useCallback(() => setPreview(null), [])
  const closeLegalDoc = useCallback(() => setActiveLegalDoc(null), [])
  const closeBlog = useCallback(() => setActiveBlog(null), [])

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

  return (
    <div
      className="app-shell studio-bg relative min-h-screen overflow-x-clip text-zinc-100"
      data-theme={theme}
      data-last-status={message ? messageType : undefined}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div
        className="studio-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[560px]"
        aria-hidden="true"
      />

      {siteConfig?.announcement?.enabled && siteConfig.announcement.text && (
        <aside className="announcement-banner relative z-50" role="status">
          {siteConfig.announcement.text}
        </aside>
      )}

      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={toggleMobileMenu}
        onCloseMobileMenu={closeMobileMenu}
        onFocusUrlInput={focusUrlInput}
      />

      <main className="relative z-10">
        <HeroSection
          videoUrl={videoUrl}
          onVideoUrlChange={setVideoUrl}
          onSubmit={fetchThumbnails}
          onPaste={pasteFromClipboard}
          onClear={clearInput}
          loading={loading}
          urlInputRef={urlInputRef}
        />

        <ResultsSection
          loading={loading}
          thumbnails={thumbnails}
          videoId={videoId}
          metadata={metadata}
          formats={formats}
          formatOptions={FORMAT_OPTIONS}
          onFormatChange={handleFormatChange}
          onCopy={copyThumbnailUrl}
          copied={copied}
          onDownload={downloadThumbnail}
          downloading={downloading}
          onDownloadAll={downloadAll}
          zipLoading={zipLoading}
          onPreview={setPreview}
          history={history}
          onSelectRecent={selectRecentSearch}
          onClearHistory={clearHistory}
        />

        <HowItWorksSection />

        <FeaturesSection />

        <BlogSection
          blogs={blogs}
          blogsLoading={blogsLoading}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectBlog={setActiveBlog}
        />

        <FaqSection />
      </main>

      <Footer onOpenLegal={setActiveLegalDoc} />

      <BackToTopButton />

      {activeLegalDoc && <LegalModal docKey={activeLegalDoc} onClose={closeLegalDoc} />}

      {activeBlog && <BlogModal blog={activeBlog} onClose={closeBlog} />}

      {preview && (
        <PreviewLightbox
          preview={preview}
          captionTitle={metadata?.title || videoId}
          onClose={closePreview}
        />
      )}
    </div>
  )
}

export default App

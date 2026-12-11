import { recordSearchMetric } from './analyticsController.js'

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

const THUMBNAIL_QUALITIES = [
  {
    quality: 'max',
    label: 'Max Resolution',
    resolution: '1280 × 720',
    badge: 'HD',
    badgeClass: 'purple',
    filename: 'maxresdefault',
  },
  {
    quality: 'high',
    label: 'High Quality',
    resolution: '480 × 360',
    badge: '480P',
    badgeClass: 'blue',
    filename: 'hqdefault',
  },
  {
    quality: 'medium',
    label: 'Medium Quality',
    resolution: '320 × 180',
    badge: '180P',
    badgeClass: 'green',
    filename: 'mqdefault',
  },
  {
    quality: 'default',
    label: 'Default Quality',
    resolution: '120 × 90',
    badge: '120P',
    badgeClass: 'gray',
    filename: 'default',
  },
]
const THUMBNAIL_FILENAMES = new Set(THUMBNAIL_QUALITIES.map(({ filename }) => filename))

function formatDuration(isoDuration) {
  const match = isoDuration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/)
  if (!match) return null

  const hours = Number(match[1] || 0)
  const minutes = Number(match[2] || 0)
  const seconds = Number(match[3] || 0)
  if (hours) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

async function getVideoMetadata(videoId) {
  let metadata = {
    title: `YouTube video ${videoId}`,
    channel: 'Channel information unavailable',
    duration: null,
  }
  let oembedStatus = null

  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      { signal: AbortSignal.timeout(5000) },
    )
    oembedStatus = typeof response?.status === 'number' ? response.status : response?.ok ? 200 : 404
    if (!response.ok) throw new Error(`YouTube oEmbed returned ${oembedStatus}.`)
    const result = await response.json()
    metadata = {
      ...metadata,
      title: typeof result.title === 'string' ? result.title : metadata.title,
      channel: typeof result.author_name === 'string' ? result.author_name : metadata.channel,
    }
  } catch (error) {
    console.warn(`Could not retrieve YouTube title/channel for ${videoId}:`, error.message)
  }

  if (process.env.YOUTUBE_API_KEY && oembedStatus !== 404 && oembedStatus !== 400) {
    try {
      const apiUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
      apiUrl.searchParams.set('part', 'contentDetails')
      apiUrl.searchParams.set('id', videoId)
      apiUrl.searchParams.set('key', process.env.YOUTUBE_API_KEY)
      const response = await fetch(apiUrl, { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error(`YouTube Data API returned ${response.status}.`)
      const result = await response.json()
      const isoDuration = result.items?.[0]?.contentDetails?.duration
      if (typeof isoDuration === 'string') metadata.duration = formatDuration(isoDuration)
    } catch (error) {
      console.warn(`Could not retrieve YouTube duration for ${videoId}:`, error.message)
    }
  }

  return { metadata, oembedStatus }
}

async function checkThumbnailAvailability(videoId, filename) {
  try {
    const headResponse = await fetch(
      `https://img.youtube.com/vi/${videoId}/${filename}.jpg`,
      {
        method: 'HEAD',
        signal: AbortSignal.timeout(5000),
      },
    )
    if (!headResponse?.ok) {
      return typeof headResponse?.status === 'number' && headResponse.status >= 500
        ? 'network_error'
        : 'unavailable'
    }
    const contentType = headResponse.headers?.get?.('content-type') || ''
    if (contentType && !contentType.startsWith('image/')) return 'unavailable'
    return 'available'
  } catch {
    return 'network_error'
  }
}

function normalizeCandidateUrl(rawInput) {
  const trimmed = rawInput.trim()
  if (!trimmed) return null

  // If the user pasted share text containing a URL, pull out the first http(s) URL.
  const embeddedUrl = trimmed.match(/https?:\/\/[^\s<>'"]+/i)?.[0]?.replace(/[),.;]+$/, '')
  if (embeddedUrl) return embeddedUrl

  // Support links pasted without a scheme (e.g. youtu.be/ID or www.youtube.com/watch?v=ID).
  if (
    /^(?:www\.|m\.|music\.|studio\.)?(?:youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(
      trimmed,
    ) ||
    /^(?:img\.youtube\.com|i[1-4]?\.ytimg\.com)\//i.test(trimmed)
  ) {
    return `https://${trimmed}`
  }

  return trimmed
}

function extractVideoId(input) {
  const normalized = normalizeCandidateUrl(input)
  if (!normalized) return null

  let parsedUrl
  try {
    parsedUrl = new URL(normalized)
  } catch {
    return null
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) return null

  const hostname = parsedUrl.hostname.toLowerCase()
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/'
  let candidate = null

  if (YOUTU_BE_HOSTS.has(hostname)) {
    candidate = pathname.match(/^\/([a-zA-Z0-9_-]{11})$/)?.[1]
  } else if (hostname === 'studio.youtube.com') {
    candidate = pathname.match(/^\/video\/([a-zA-Z0-9_-]{11})(?:\/|$)/)?.[1]
  } else if (THUMBNAIL_IMAGE_HOSTS.has(hostname)) {
    candidate = pathname.match(/^\/(?:vi|vi_webp)\/([a-zA-Z0-9_-]{11})(?:\/|$)/)?.[1]
  } else if (YOUTUBE_HOSTS.has(hostname)) {
    if (pathname === '/watch') {
      candidate = parsedUrl.searchParams.get('v')?.trim() ?? null
    } else if (pathname === '/attribution_link') {
      const nestedPath = parsedUrl.searchParams.get('u')
      if (nestedPath) {
        return extractVideoId(`https://www.youtube.com${nestedPath.startsWith('/') ? '' : '/'}${nestedPath}`)
      }
    } else {
      candidate = pathname.match(
        /^\/(?:shorts|embed|live|v|e)\/([a-zA-Z0-9_-]{11})$/,
      )?.[1]
    }
  }

  return candidate && VIDEO_ID_PATTERN.test(candidate) ? candidate : null
}

export async function getThumbnails(request, response, recordSearch = recordSearchMetric) {
  try {
    const { url } = request.body ?? {}
    if (typeof url !== 'string' || !url.trim()) {
      return response.status(400).json({
        success: false,
        error: 'A YouTube video URL is required.',
      })
    }

    const videoId = extractVideoId(url.trim())
    if (!videoId) {
      return response.status(400).json({
        success: false,
        error: 'Enter a valid YouTube video, youtu.be, or Shorts URL.',
      })
    }

    const [{ metadata, oembedStatus }, availabilityStates] = await Promise.all([
      getVideoMetadata(videoId),
      Promise.all(
        THUMBNAIL_QUALITIES.map((item) => checkThumbnailAvailability(videoId, item.filename)),
      ),
    ])

    const availableCount = availabilityStates.filter((state) => state === 'available').length
    const networkErrorCount = availabilityStates.filter((state) => state === 'network_error').length
    const allProbesNetworkFailed =
      networkErrorCount === THUMBNAIL_QUALITIES.length && oembedStatus === null

    if (allProbesNetworkFailed) {
      return response.status(503).json({
        success: false,
        code: 'UPSTREAM_UNAVAILABLE',
        error: 'Could not reach YouTube right now. Please try again in a moment.',
      })
    }

    const isVideoUnavailable =
      availableCount === 0 || oembedStatus === 404 || oembedStatus === 400

    if (isVideoUnavailable) {
      return response.status(404).json({
        success: false,
        code: 'VIDEO_NOT_FOUND',
        error:
          'This video does not exist, is private, or the link is incomplete. Please check the link and try again.',
      })
    }

    // Analytics ko background me daal diya taake main response block na ho
    const recordFn =
      typeof recordSearch === 'function' && recordSearch.name !== 'next'
        ? recordSearch
        : recordSearchMetric
    try {
      await recordFn()
    } catch (err) {
      console.warn('Analytics recording skipped:', err.message)
    }

    const thumbnails = THUMBNAIL_QUALITIES.map((item, index) => ({
      ...item,
      url: `/thumbnails/image/${videoId}/${item.filename}`,
      available: availabilityStates[index] === 'available',
    }))

    // Check if headers are already sent to prevent ERR_HTTP_HEADERS_SENT
    if (response.headersSent) {
      return
    }

    return response.json({
      success: true,
      videoId,
      metadata,
      thumbnails,
    })
  } catch (error) {
    console.error('Error in getThumbnails:', error)
    if (!response.headersSent) {
      return response.status(500).json({
        success: false,
        error: 'Internal server error while processing thumbnail.',
      })
    }
  }
}

export async function getThumbnailImage(request, response, next) {
  const { videoId, filename } = request.params
  if (!VIDEO_ID_PATTERN.test(videoId) || !THUMBNAIL_FILENAMES.has(filename)) {
    return response.status(400).json({ success: false, error: 'Invalid thumbnail image request.' })
  }

  try {
    const imageResponse = await fetch(
      `https://img.youtube.com/vi/${videoId}/${filename}.jpg`,
      { signal: AbortSignal.timeout(8000) },
    )
    const contentType = imageResponse.headers.get('content-type') || ''
    if (!imageResponse.ok || !contentType.startsWith('image/')) {
      return response.status(404).json({ success: false, error: 'This thumbnail quality is not available.' })
    }

    const image = Buffer.from(await imageResponse.arrayBuffer())
    if (image.length > 8 * 1024 * 1024) {
      return response.status(502).json({ success: false, error: 'The thumbnail image is too large to serve.' })
    }
    response.set('Content-Type', contentType)
    response.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
    response.set('X-Content-Type-Options', 'nosniff')
    return response.send(image)
  } catch (error) {
    return next(error)
  }
}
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

export function parseYouTubeUrl(rawInput) {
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

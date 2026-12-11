import assert from 'node:assert/strict'
import test from 'node:test'
import { getThumbnails } from './thumbnailController.js'

async function requestThumbnails(url, recordSearch = async () => {}) {
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }

  await getThumbnails({ body: { url } }, response, recordSearch)
  return response
}

test('returns all four proxied thumbnail variants for supported YouTube links', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ title: 'Test video', author_name: 'Test channel' }),
  })
  const urls = [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://www.youtube.com/watch/?v=dQw4w9WgXcQ&si=abc123',
    'https://youtu.be/dQw4w9WgXcQ?t=30',
    'https://www.youtu.be/dQw4w9WgXcQ',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    'https://studio.youtube.com/video/dQw4w9WgXcQ/edit',
    'https://www.youtube.com/attribution_link?u=%2Fwatch%3Fv%3DdQw4w9WgXcQ%26feature%3Dshare',
    'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    'youtu.be/dQw4w9WgXcQ',
    'www.youtube.com/watch?v=dQw4w9WgXcQ',
    'Watch this video https://youtu.be/dQw4w9WgXcQ?si=share',
  ]

  try {
    for (const url of urls) {
      const response = await requestThumbnails(url)
      assert.equal(response.statusCode, 200)
      assert.equal(response.body.videoId, 'dQw4w9WgXcQ')
      assert.deepEqual(response.body.metadata, {
        title: 'Test video',
        channel: 'Test channel',
        duration: null,
      })
      assert.deepEqual(
        response.body.thumbnails.map(({ quality, url: imageUrl }) => [
          quality,
          imageUrl,
        ]),
        [
          ['max', '/thumbnails/image/dQw4w9WgXcQ/maxresdefault'],
          ['high', '/thumbnails/image/dQw4w9WgXcQ/hqdefault'],
          ['medium', '/thumbnails/image/dQw4w9WgXcQ/mqdefault'],
          ['default', '/thumbnails/image/dQw4w9WgXcQ/default'],
        ],
      )
    }
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('records one daily search for a valid YouTube URL', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ title: 'Test video', author_name: 'Test channel' }),
  })
  let recorded = 0

  try {
    const response = await requestThumbnails(
      'https://youtu.be/dQw4w9WgXcQ',
      async () => { recorded += 1 },
    )
    assert.equal(response.statusCode, 200)
    assert.equal(recorded, 1)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('rejects missing URLs, unsupported hosts, and malformed video IDs', async () => {
  for (const url of [
    '',
    'https://example.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/too-short',
  ]) {
    const response = await requestThumbnails(url)
    assert.equal(response.statusCode, 400)
    assert.equal(response.body.success, false)
  }
})

test('returns 404 VIDEO_NOT_FOUND for nonexistent or private videos', async () => {
  const originalFetch = globalThis.fetch
  let recorded = 0
  globalThis.fetch = async (targetUrl) => {
    if (String(targetUrl).includes('oembed')) {
      return { ok: false, status: 400 }
    }
    return { ok: false, status: 404 }
  }

  try {
    const response = await requestThumbnails(
      'https://www.youtube.com/watch?v=xxxxxxxxxxx',
      async () => { recorded += 1 },
    )
    assert.equal(response.statusCode, 404)
    assert.equal(response.body.success, false)
    assert.equal(response.body.code, 'VIDEO_NOT_FOUND')
    assert.equal(recorded, 0)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('marks unavailable resolutions individually while returning available ones', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (targetUrl) => {
    const href = String(targetUrl)
    if (href.includes('oembed')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ title: 'Me at the zoo', author_name: 'jawed' }),
      }
    }
    if (href.includes('maxresdefault')) {
      return { ok: false, status: 404 }
    }
    return { ok: true, status: 200 }
  }

  try {
    const response = await requestThumbnails('https://www.youtube.com/watch?v=jNQXAC9IVRw')
    assert.equal(response.statusCode, 200)
    assert.deepEqual(
      response.body.thumbnails.map(({ quality, available }) => [quality, available]),
      [
        ['max', false],
        ['high', true],
        ['medium', true],
        ['default', true],
      ],
    )
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('still succeeds for a valid video when oEmbed fails with a network error', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (targetUrl) => {
    const href = String(targetUrl)
    if (href.includes('oembed')) {
      throw new TypeError('fetch failed: ECONNRESET')
    }
    return { ok: true, status: 200 }
  }

  try {
    const response = await requestThumbnails('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    assert.equal(response.statusCode, 200)
    assert.equal(response.body.success, true)
    assert.equal(response.body.videoId, 'dQw4w9WgXcQ')
    assert.equal(response.body.metadata.title, 'YouTube video dQw4w9WgXcQ')
    assert.equal(response.body.thumbnails.filter((t) => t.available).length, 4)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('returns 503 UPSTREAM_UNAVAILABLE (not VIDEO_NOT_FOUND) when all upstream probes fail with network errors', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => {
    throw new TypeError('fetch failed: network timeout')
  }

  try {
    const response = await requestThumbnails('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    assert.equal(response.statusCode, 503)
    assert.equal(response.body.success, false)
    assert.equal(response.body.code, 'UPSTREAM_UNAVAILABLE')
  } finally {
    globalThis.fetch = originalFetch
  }
})

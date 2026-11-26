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

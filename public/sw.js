// HiKid service worker.
// - Pages (HTML) are network-first, so a new deploy shows up on the next visit.
// - Hashed assets (JS, CSS, fonts) and voice clips are cache-first: the first
//   visit stores them on the device, later visits (even offline) are instant.
const SHELL_CACHE = 'hikid-shell-v1'
const CLIPS_CACHE = 'hikid-clips-v1'
const CURRENT = [SHELL_CACHE, CLIPS_CACHE]

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => k.startsWith('hikid-') && !CURRENT.includes(k))
          .map((k) => caches.delete(k))
      )
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  let url
  try {
    url = new URL(req.url)
  } catch {
    return
  }
  if (url.origin !== self.location.origin) return
  if (req.mode === 'navigate') {
    event.respondWith(pageFirst(req))
    return
  }
  if (url.pathname.includes('/assets/')) {
    event.respondWith(cachedAsset(req, url))
    return
  }
  event.respondWith(otherFile(req, url))
})

const indexKey = () => new URL('index.html', self.registration.scope).href

async function pageFirst(req) {
  const cache = await caches.open(SHELL_CACHE)
  try {
    const res = await fetch(req)
    if (res && res.ok) cache.put(indexKey(), res.clone()).catch(() => {})
    return res
  } catch {
    const cached =
      (await cache.match(req, { ignoreSearch: true })) || (await cache.match(indexKey()))
    if (cached) return cached
    return new Response('目前没有网络，请联网后再打开一次。', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    })
  }
}

async function otherFile(req, url) {
  const cache = await caches.open(SHELL_CACHE)
  const hit = await cache.match(url.href)
  if (hit) return hit
  try {
    const res = await fetch(req)
    if (res && res.status === 200) cache.put(url.href, res.clone()).catch(() => {})
    return res
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' })
  }
}

async function cachedAsset(req, url) {
  const isClip = url.pathname.endsWith('.mp3')
  const cache = await caches.open(isClip ? CLIPS_CACHE : SHELL_CACHE)
  let res = await cache.match(url.href)
  if (!res) {
    try {
      const fetched = await fetch(url.href)
      if (fetched && fetched.status === 200 && fetched.type === 'basic') {
        cache.put(url.href, fetched.clone()).catch(() => {})
      }
      res = fetched
    } catch {
      return new Response('', { status: 504, statusText: 'Offline' })
    }
  }
  const range = req.headers.get('range')
  return range && res.status === 200 ? slice(res, range) : res
}

/** Answer a media element's `Range: bytes=a-b` request from the cached full file. */
async function slice(res, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
  if (!m) return res
  let buf
  try {
    buf = await res.arrayBuffer()
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' })
  }
  const size = buf.byteLength
  let start
  let end
  if (m[1] === '') {
    const suffix = Number(m[2] || 0)
    start = Math.max(0, size - suffix)
    end = size - 1
  } else {
    start = Number(m[1])
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1)
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  }
  const chunk = buf.slice(start, end + 1)
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(chunk.byteLength),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes'
    }
  })
}

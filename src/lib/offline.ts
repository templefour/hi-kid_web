// Offline cache: lets the app open instantly and keeps every voice clip on the
// device, so slow mobile networks no longer delay lessons or the toy room.
//
// - public/sw.js caches hashed assets (JS, CSS, fonts, voice clips) as they are
//   fetched and serves them cache-first; HTML stays network-first so a new
//   deploy is picked up on the next visit.
// - After the first load, all voice clips are fetched quietly in the background
//   (a few at a time, skipped on "data saver" / 2G connections).
import { isDesktopApp } from './desktop'
import { allClipUrls } from './speech'

type NetInfo = { saveData?: boolean; effectiveType?: string }

/** True when downloading all voice clips in the background is kind to the network. */
export function canWarmClips(info?: NetInfo): boolean {
  if (!info) return true
  if (info.saveData) return false
  return info.effectiveType !== 'slow-2g' && info.effectiveType !== '2g'
}

function connectionInfo(): NetInfo | undefined {
  if (typeof navigator === 'undefined') return undefined
  return (navigator as Navigator & { connection?: NetInfo }).connection
}

/** Wait until the service worker takes control of this page (first visit only). */
function waitForController(timeout = 5000): Promise<boolean> {
  const sw = navigator.serviceWorker
  if (sw.controller) return Promise.resolve(true)
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(!!sw.controller), timeout)
    sw.addEventListener(
      'controllerchange',
      () => {
        clearTimeout(timer)
        resolve(true)
      },
      { once: true }
    )
  })
}

/** Fetch every voice clip so the service worker stores it on the device. */
export async function warmClips(
  concurrency = 4,
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  const urls = allClipUrls()
  let next = 0
  let done = 0
  const worker = async (): Promise<void> => {
    while (next < urls.length) {
      const url = urls[next++]
      try {
        await fetch(url)
      } catch {
        // Offline or interrupted: whatever was cached stays, the rest is retried next visit.
      }
      done += 1
      onProgress?.(done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker))
}

/** Same-origin files that make up the page itself (HTML, JS, CSS, fonts, icons). */
export function shellUrls(): string[] {
  const origin = window.location.origin
  const urls = new Set<string>([new URL('./', document.baseURI).href])
  urls.add(new URL('index.html', document.baseURI).href)
  for (const entry of performance.getEntriesByType('resource')) {
    if (entry.name.startsWith(origin)) urls.add(entry.name)
  }
  for (const el of document.querySelectorAll<HTMLLinkElement>('link[href]')) {
    if (el.href.startsWith(origin)) urls.add(el.href)
  }
  for (const href of stylesheetUrls()) {
    if (href.startsWith(origin)) urls.add(href)
  }
  return [...urls].filter((u) => !/\.mp3(\?|$)/.test(u))
}

/** Fonts and background images referenced by the stylesheets (they load after `load`). */
function stylesheetUrls(): string[] {
  const out: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    const base = sheet.href || document.baseURI
    for (const rule of Array.from(rules)) {
      const text = rule.cssText || ''
      const re = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g
      let m: RegExpExecArray | null
      while ((m = re.exec(text))) {
        if (m[1].startsWith('data:')) continue
        try {
          out.push(new URL(m[1], base).href)
        } catch {
          // ignore malformed url
        }
      }
    }
  }
  return out
}

/**
 * The first visit loads the page before the service worker exists, so those
 * files were never seen by it. Fetch them once more (usually from the browser
 * cache) so a single visit is enough to open the app offline later.
 */
export async function warmShell(): Promise<void> {
  for (const url of shellUrls()) {
    try {
      await fetch(url)
    } catch {
      // best effort
    }
  }
}

/** Register the service worker and start warming the voice clips. */
export function registerOfflineCache(): void {
  if (!import.meta.env.PROD) return
  if (isDesktopApp()) return
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  if (!/^https?:$/.test(window.location.protocol)) return
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready)
      .then(() => waitForController())
      .then(async (controlled) => {
        if (!controlled) return
        await warmShell()
        if (canWarmClips(connectionInfo())) await warmClips()
      })
      .catch(() => undefined)
  })
}

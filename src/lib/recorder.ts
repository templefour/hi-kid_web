// "Say it with me": record the child for a moment so they can hear themselves
// next to the model voice. There is no speech recognition and nothing leaves
// the device; a simple volume check tells whether the child said anything.

export type RecordResult =
  | { ok: true; url: string; spoke: boolean }
  | { ok: false; reason: 'denied' | 'unsupported' }

export interface RecordOptions {
  /** Hard limit for one recording. */
  maxMs?: number
  /** Live loudness 0..1 for the on-screen meter. */
  onLevel?: (level: number) => void
}

/** Voiced time needed before we count it as "the child spoke". */
const SPOKE_MS = 150
/** Stop this long after the child goes quiet. */
const TRAILING_SILENCE_MS = 900
/** Give up waiting for a first sound after this long. */
const WAIT_FOR_VOICE_MS = 4000
const TICK_MS = 50

let stream: MediaStream | null = null
let ctx: AudioContext | null = null
let active: { cancel: () => void } | null = null
let lastUrl: string | null = null

export function micSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined' &&
    typeof AudioContext !== 'undefined'
  )
}

function streamAlive(s: MediaStream | null): s is MediaStream {
  return !!s && s.getAudioTracks().some((t) => t.readyState === 'live')
}

function forgetLastRecording(): void {
  if (lastUrl) URL.revokeObjectURL(lastUrl)
  lastUrl = null
}

/** Decide from loudness samples whether a recording should stop. Pure, for tests. */
export function shouldStop(
  elapsedMs: number,
  voicedMs: number,
  sinceVoiceMs: number,
  maxMs: number
): boolean {
  if (elapsedMs >= maxMs) return true
  if (voicedMs >= SPOKE_MS) return sinceVoiceMs >= TRAILING_SILENCE_MS
  return elapsedMs >= Math.min(maxMs, WAIT_FOR_VOICE_MS)
}

export async function recordOnce(options: RecordOptions = {}): Promise<RecordResult> {
  const { maxMs = 4000, onLevel } = options
  if (!micSupported()) return { ok: false, reason: 'unsupported' }
  active?.cancel()

  try {
    if (!streamAlive(stream)) {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      })
    }
    if (!ctx || ctx.state === 'closed') ctx = new AudioContext()
    if (ctx.state === 'suspended') await ctx.resume()
  } catch {
    stream = null
    return { ok: false, reason: 'denied' }
  }

  const mic = stream
  const source = ctx.createMediaStreamSource(mic)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  source.connect(analyser)
  const samples = new Float32Array(analyser.fftSize)

  let recorder: MediaRecorder
  try {
    recorder = new MediaRecorder(mic)
  } catch {
    source.disconnect()
    return { ok: false, reason: 'unsupported' }
  }

  return new Promise((resolve) => {
    const chunks: Blob[] = []
    const startedAt = performance.now()
    let lastTick = startedAt
    let lastVoiceAt = startedAt
    let voicedMs = 0
    let noise = 0
    let noiseSamples = 0
    let cancelled = false
    let finished = false

    const finish = (): void => {
      if (finished) return
      finished = true
      clearInterval(timer)
      source.disconnect()
      active = null
      onLevel?.(0)
      if (recorder.state !== 'inactive') recorder.stop()
    }

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data)
    }
    recorder.onstop = () => {
      forgetLastRecording()
      lastUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }))
      resolve({ ok: true, url: lastUrl, spoke: !cancelled && voicedMs >= SPOKE_MS })
    }

    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples)
      let sum = 0
      for (const s of samples) sum += s * s
      const rms = Math.sqrt(sum / samples.length)
      const now = performance.now()
      const dt = now - lastTick
      lastTick = now
      const elapsed = now - startedAt

      // The first moments estimate the room noise so a noisy room still works.
      if (elapsed < 200) {
        noise = (noise * noiseSamples + rms) / (noiseSamples + 1)
        noiseSamples++
      }
      const threshold = Math.min(0.06, Math.max(0.015, noise * 3))
      if (rms > threshold) {
        voicedMs += dt
        lastVoiceAt = now
      }
      onLevel?.(Math.min(1, rms * 8))
      if (shouldStop(elapsed, voicedMs, now - lastVoiceAt, maxMs)) finish()
    }, TICK_MS)

    active = {
      cancel: () => {
        cancelled = true
        finish()
      }
    }
    recorder.start()
  })
}

export function cancelRecording(): void {
  active?.cancel()
}

/** Turn the microphone off (called when a lesson ends). */
export function releaseMic(): void {
  cancelRecording()
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  forgetLastRecording()
}

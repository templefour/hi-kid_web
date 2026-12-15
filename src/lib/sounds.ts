// Tiny Web Audio sound effects for lessons (no audio assets needed).

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  try {
    if (!ctx || ctx.state === 'closed') ctx = new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freqs: number[], step: number, type: OscillatorType, volume = 0.2): void {
  const c = getCtx()
  if (!c) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.connect(gain)
  gain.connect(c.destination)
  osc.type = type
  const t0 = c.currentTime
  freqs.forEach((f, i) => osc.frequency.setValueAtTime(f, t0 + i * step))
  const end = t0 + freqs.length * step
  gain.gain.setValueAtTime(volume, t0)
  gain.gain.exponentialRampToValueAtTime(0.001, end + 0.1)
  osc.start(t0)
  osc.stop(end + 0.1)
}

/** Bright rising chime for a correct answer. */
export function playCorrect(): void {
  tone([660, 880, 1320], 0.08, 'sine')
}

/** Soft low "boop" for a wrong answer — gentle, not scary. */
export function playWrong(): void {
  tone([330, 262], 0.12, 'triangle', 0.12)
}

/** Quick falling "pop" for a balloon. */
export function playPop(): void {
  tone([900, 500, 220], 0.035, 'square', 0.12)
}

/** Little fanfare for the result screen. */
export function playFanfare(): void {
  tone([523, 659, 784, 1047, 784, 1047], 0.11, 'sine')
}

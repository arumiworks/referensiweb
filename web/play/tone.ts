let ctx: AudioContext | null = null
/** One plain tone. The app has no voice, and every tone also shows on the board. */
export function tone(hz: number, seconds = 0.4, type: OscillatorType = 'triangle') {
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime
    o.type = type
    o.frequency.value = hz
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + seconds + 0.05)
  } catch {
    /* no audio on this device, the board still works */
  }
}

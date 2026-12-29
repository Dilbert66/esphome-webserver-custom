// The sounds of the Home Assistant cards, made by the browser so that the device doesn't have to store them
const PERIOD_MS = 1540;
const BEEP_SPACING = 0.19; // seconds
const BEEP_LENGTH = 0.12;
const FREQUENCY = 1015;
const MAX_BEEPS = 8; // as many as fit in a period

let context: AudioContext | undefined;
let output: GainNode | undefined;
let timer: number | undefined;
let playing = 0;
let busyUntil = 0; // when the beeps that are playing end, in seconds of the audio clock
let once = { at: -PERIOD_MS, count: 0, keypads: new WeakSet<object>() }; // the last beeps that were not repeated

// The number of beeps of each keypad. They share one sound, as the panel often beeps on all partitions at once.
const requests = new Map<object, { count: number; volume: number; done: boolean }>();

function loudest() {
  let result = { count: 0, volume: 0, done: false };
  for (const request of requests.values()) if (!request.done && request.count > result.count) result = request;
  return result;
}

function play() {
  const { count, volume } = loudest();
  playing = count;
  if (!count) {
    clearInterval(timer);
    timer = undefined;
    return;
  }
  // The browser blocks sound until the page is used: try again on the next turn
  if (context!.state !== "running") {
    context!.resume().catch(() => {});
    return;
  }
  output!.gain.value = Math.min(Math.max(volume, 0), 100) / 100;
  const start = Math.max(context!.currentTime + 0.02, busyUntil); // after the beeps that are still playing
  busyUntil = start + (Math.min(count, MAX_BEEPS) + 1) * BEEP_SPACING;
  for (let i = 0; i < Math.min(count, MAX_BEEPS); i++) {
    const at = start + i * BEEP_SPACING;
    const tone = context!.createOscillator();
    const envelope = context!.createGain(); // fades in and out, to avoid clicks
    tone.frequency.value = FREQUENCY;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(1, at + 0.005);
    envelope.gain.setValueAtTime(1, at + BEEP_LENGTH - 0.02);
    envelope.gain.linearRampToValueAtTime(0, at + BEEP_LENGTH);
    tone.connect(envelope).connect(output!);
    tone.start(at);
    tone.stop(at + BEEP_LENGTH);
  }
  // 1 and 2 beeps go on until the panel stops them, more are played once
  if (count > 2) {
    once = { at: performance.now(), count, keypads: new WeakSet<object>() };
    for (const [keypad, request] of requests) {
      if (request.count !== count) continue;
      request.done = true;
      once.keypads.add(keypad);
    }
  }
}

/// Plays the beeps of a keypad. `volume` is 0 to 100. A count of 0 stops them.
export function setBeeps(keypad: object, count: number, volume: number) {
  const request = requests.get(keypad);
  if (!(count > 0)) requests.delete(keypad);
  else if (request?.count === count) request.volume = volume;
  else {
    // Another keypad may just have played the same beeps. New beeps of this keypad are always played.
    const done = count === once.count && !once.keypads.has(keypad) && performance.now() - once.at < PERIOD_MS;
    if (done) once.keypads.add(keypad);
    requests.set(keypad, { count, volume, done });
  }

  const next = loudest().count;
  if (next && !context) {
    context = new AudioContext();
    output = context.createGain();
    output.connect(context.destination);
    // Phones only allow sound to start in a tap
    for (const type of ["pointerup", "keydown"])
      document.addEventListener(type, () => context!.state !== "running" && context!.resume().catch(() => {}), true);
  }
  // Fewer beeps wait for their turn, so that they don't mix with the ones that are playing
  if (timer !== undefined && next && next <= playing) return;
  clearInterval(timer);
  timer = next ? window.setInterval(play, PERIOD_MS) : undefined;
  play();
}

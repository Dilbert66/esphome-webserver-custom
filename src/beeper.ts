// The sounds of the Home Assistant cards, made by the browser so that the device doesn't have to store them
const PERIOD_MS = 1540;
const BEEP_SPACING = 0.19; // seconds
const BEEP_LENGTH = 0.12;
const FREQUENCY = 1015;

let context: AudioContext | undefined;
let output: GainNode | undefined;
let timer: number | undefined;
let playing = 0;

// The number of beeps of each keypad. They share one sound, as the panel often beeps on all partitions at once.
const requests = new Map<object, { count: number; volume: number }>();

function play() {
  // The browser blocks sound until the page is used: try again on the next turn
  if (context!.state !== "running") {
    context!.resume().catch(() => {});
    return;
  }
  const start = context!.currentTime + 0.02;
  for (let i = 0; i < Math.min(playing, 3); i++) {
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
  if (playing > 2) stop();
}

function stop() {
  clearInterval(timer);
  timer = undefined;
}

/// Plays the beeps of a keypad. `volume` is 0 to 100. A count of 0 stops them.
export function setBeeps(keypad: object, count: number, volume: number) {
  if (count > 0) requests.set(keypad, { count, volume });
  else requests.delete(keypad);

  let loudest = { count: 0, volume: 0 };
  for (const request of requests.values()) if (request.count > loudest.count) loudest = request;
  if (loudest.count > 0) {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.connect(context.destination);
      // Phones only allow sound to start in a tap
      for (const type of ["pointerup", "keydown"])
        document.addEventListener(type, () => context!.state !== "running" && context!.resume().catch(() => {}));
    }
    output!.gain.value = Math.min(Math.max(loudest.volume, 0), 100) / 100;
  }
  if (loudest.count === playing) return;
  playing = loudest.count;
  stop();
  if (!playing) return;
  timer = window.setInterval(play, PERIOD_MS);
  play();
}

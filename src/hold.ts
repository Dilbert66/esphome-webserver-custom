const HOLD_MS = 2000;

/// Runs an action once a key has been held down for 2 seconds, so that a stray tap can't set off an alarm.
/// Call it on the pointerdown and keydown events of the key. Letting go, sliding off the key, a second finger,
/// another key or leaving the page cancels it. The key has the class "holding" in the meantime.
/// `showHint` gets the texts that tell what to do and when it is done.
export function holdKey(event: PointerEvent | KeyboardEvent, label: string, showHint: (text: string) => void, action: () => void) {
  const key = event.currentTarget as HTMLElement;
  if ("key" in event) {
    if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
  }
  showHint(`Hold ${label} for 2 seconds`);
  if (!("key" in event) && (!event.isPrimary || event.button !== 0)) return;

  const listeners = new AbortController();
  const stop = () => {
    clearTimeout(timer);
    listeners.abort();
    key.classList.remove("holding");
  };
  const finish = () => {
    stop();
    if (!key.isConnected) return;
    action();
    showHint(`${label} pressed`);
  };
  // The short extra wait lets a release that a busy page has not handled yet go first
  let timer = window.setTimeout(() => (timer = window.setTimeout(finish, 30)), HOLD_MS);
  key.classList.add("holding");

  const options: any = { capture: true, signal: listeners.signal };
  for (const type of ["pointerup", "pointercancel", "pointerdown", "keyup", "blur"])
    window.addEventListener(type, stop, options);
  window.addEventListener("keydown", (e) => e.repeat || stop(), options);
  document.addEventListener("visibilitychange", stop, options);
  window.addEventListener("pointermove", (e) => {
    const target = (key.getRootNode() as ShadowRoot).elementFromPoint(e.clientX, e.clientY);
    if (!key.contains(target)) stop();
  }, options);
}

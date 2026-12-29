import { isJson, decrypt } from "./esp-crypt";

const STORAGE_KEY = "keypad_config";

let deviceConfig: any = null;

/// The layout saved with the page's Config editor, or else the one from the device. Null when there is none.
export function currentConfig() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === null ? deviceConfig : JSON.parse(saved);
}

/// Handles a key_config event, and returns the layout to use.
export function receiveConfig(e: MessageEvent) {
  let data = e.data;
  if (isJson(data)) data = JSON.parse(data);
  if (data?.iv != null) data = decrypt(data);
  if (data instanceof Object) deviceConfig = data;
  return currentConfig();
}

/// Saves a layout in this browser. An empty one goes back to the layout from the device.
export function saveConfig(config: any) {
  if (config == null) resetConfig();
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function resetConfig() {
  localStorage.removeItem(STORAGE_KEY);
}

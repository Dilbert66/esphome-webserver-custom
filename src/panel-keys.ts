import { getBasePath } from "./esp-entity-table";
import { encrypt } from "./esp-crypt";

const SEND_TIMEOUT_MS = 10000;

interface PanelKeys {
  keys: string;
  partition: number;
}

let waiting: PanelKeys[] = [];
let sending = false;

async function post(message: PanelKeys) {
  const data = JSON.stringify({
    ...message,
    method: "POST",
    action: "set",
    oid: "alarm_panel",
    domain: "alarm_panel",
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const r = await fetch(`${getBasePath()}/api`, {
      method: "POST",
      body: encrypt(data),
      signal: controller.signal,
    });
    if (!r.ok) throw new Error(r.statusText || `status ${r.status}`);
  } finally {
    clearTimeout(timer);
  }
}

/// Sends keys to the panel one request at a time, so that they arrive in the order they were pressed.
export async function sendKeys(keys: string, partition: number) {
  waiting.push({ keys, partition });
  if (sending) return;
  sending = true;
  try {
    while (waiting.length) await post(waiting.shift()!);
  } catch (error) {
    // Without the failed key the ones after it could mean something else
    waiting = [];
    console.log(error);
    alert(error + "\nPress F5 to reload the page");
  } finally {
    sending = false;
  }
}

import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { isJson, decrypt } from "./esp-crypt";
import { currentConfig, receiveConfig } from "./keypad-config";
import { sendKeys } from "./panel-keys";
import { setBeeps } from "./beeper";
import { holdKey } from "./hold";

/// The parts that the keypads have in common: the layout, the values from the device, and sending keys.
export abstract class AlarmKeypad extends LitElement {
  @property({ type: String }) scheme = "";
  @property({ type: Number }) current_partition = 1;
  @property({ type: Boolean }) offline = false;

  @state() protected config: any = currentConfig() ?? {};

  @state() private hint = "";

  protected defaultVibration = 5;
  private hintTimer = 0;
  private values: { [id: string]: any } = {};
  private styleNames: string[] = [];

  connectedCallback() {
    super.connectedCallback();
    window.source?.addEventListener("key_config", this.onConfig);
    window.source?.addEventListener("state", this.onState);
    this.applyStyle();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.source?.removeEventListener("key_config", this.onConfig);
    window.source?.removeEventListener("state", this.onState);
    setBeeps(this, 0, 0);
  }

  protected updated() {
    setBeeps(this, this.config.sound ?? true ? this.beeps() : 0, Number(this.config.sound_volume ?? 100));
  }

  private onConfig = (e: Event) => {
    const config = receiveConfig(e as MessageEvent);
    if (!config) return;
    this.config = config;
    this.applyStyle();
  };

  // Keeps the values of all ids, so that it doesn't matter if they arrive before the layout
  private onState = (e: Event) => {
    let data = (e as MessageEvent).data;
    if (isJson(data)) data = JSON.parse(data);
    if (data?.iv != null) data = decrypt(data);
    const id = data?.id_code || data?.id?.split("-")[2]; // the second one is deprecated
    if (!id || this.values[id] === data.value) return;
    this.values[id] = data.value;
    this.requestUpdate();
  };

  private applyStyle() {
    for (const name of this.styleNames) this.style.removeProperty(name);
    const style = this.config.style || {};
    this.styleNames = Object.keys(style).filter((name) => style[name] != null);
    for (const name of this.styleNames) this.style.setProperty(name, String(style[name]).replace(/;/g, ""));
  }

  /// The id set by a layout option, for this partition
  protected idOf(option: string, defaultId = ""): string {
    return String(this.config[option] ?? defaultId).replace("?", String(this.current_partition));
  }

  /// The text under a key. YAML reads OFF and ON without quotes as false and true.
  protected keyText(name: string, defaultText = "") {
    const text = this.config["text_" + name] ?? defaultText;
    const label = text === false ? "OFF" : text === true ? "ON" : text;
    return label === "" ? nothing : html`<div class="keypad_cmd_text">${label}</div>`;
  }

  /// The last value of an id. Undefined if there is none, or if the device is offline.
  protected lastValue(id: string) {
    return this.offline ? undefined : this.values[id];
  }

  /// The number of beeps. Anything that isn't a number counts as none.
  private beeps(): number {
    const beeps = Number(this.lastValue(this.idOf("beep", "bp_?")));
    return beeps > 0 ? beeps : 0;
  }

  protected renderDisplay() {
    const beeps = this.beeps();
    // An offline panel must not look disarmed
    const line1 = this.offline ? "Not connected" : this.lastValue(this.idOf("line_1", "ln1_?"));
    return html`
      <div class="lcd">
        <div class="lcd_lines">
          <div id="line1">${line1 ?? ""}</div>
          <div id="line2">${this.lastValue(this.idOf("line_2", "ln2_?")) ?? ""}</div>
        </div>
        ${beeps > 0
          ? html`<div id="beeps" title="${beeps} beep(s)"><iconify-icon icon="mdi:bell-ring"></iconify-icon>${beeps}</div>`
          : nothing}
        <div id="hint" role="status">${this.hint}</div>
      </div>`;
  }

  protected send(keys: any) {
    if (keys == null || keys === "") return;
    if ("vibrate" in navigator) navigator.vibrate(this.config.vibration_duration ?? this.defaultVibration);
    sendKeys(String(keys), this.current_partition);
  }

  /// For the pointerdown and keydown events of a key that must be held for 2 seconds
  protected holdHandler(label: string, action: () => void) {
    return (e: any) => holdKey(e, label, (text) => this.showHint(text), action);
  }

  // A long press must not open the menu of the browser
  protected noMenu(e: Event) {
    e.preventDefault();
  }

  /// Shows a text over the edge of the display for a few seconds
  private showHint(text: string) {
    this.hint = text;
    clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => (this.hint = ""), 4000);
  }

  protected confirmed(name: string) {
    return confirm(`Are you sure you want to trigger the ${name} command`);
  }
}

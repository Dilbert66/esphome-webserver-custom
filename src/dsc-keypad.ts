import { html, CSSResult } from "lit";
import { customElement } from "lit/decorators.js";
import { AlarmKeypad } from "./alarm-keypad";
import cssCommon from "./css/alarm_keypad";
import cssKeypad from "./css/dsc_keypad";
import icons from "./css/dsc-icons";

// The text under the keys, unless the layout has a text_... option
const KEY_TEXTS = {
  "1": "BYPASS", "2": "SERV", "3": "ALARMS",
  "4": "CHIME", "5": "CODES", "6": "FUNC",
  "7": "OUTP", "8": "PROG", "9": "NIGHT",
  star: "SELECT", "0": "", pound: "ENTER",
  stay: "STAY", away: "AWAY",
};

// The keys sent, unless the layout has a cmd_... option
const COMMANDS = { stay: "S", away: "W", chime: "C", reset: "R", exit: "X", fire: "F", alert: "A", panic: "P" };

@customElement("esp-keypad")
export class keyPad extends AlarmKeypad {
  render() {
    return html`
      <div class="container" color-scheme="${this.scheme}">
        <div class="keypad_title">Partition: ${this.current_partition}</div>
        <div id="lcd_container">
          ${this.renderDisplay()}
          <div class="status_icons">
            ${this.statusIcon("ready", "rdy_?", "icon-check", "Ready", "ok")}
            ${this.statusIcon("armed", "arm_?", "icon-armed", "Armed", "armed")}
            ${this.config.sensor_chime ? this.statusIcon("chime", "", "icon-bell", "Chime", "ok") : ""}
            ${this.statusIcon("trouble", "tr", "icon-trouble", "System Trouble", "trouble")}
            ${this.statusIcon("ac", "ac", "icon-ac", "AC Power", "ok")}
          </div>
        </div>

        <div id="buttons_area">
          <div class="keys">
            <div class="keypad_button_row">${this.key("<")}${this.key(">")}</div>
            ${this.commandKey("fire", "icon-flame", true)}
            ${this.commandKey("alert", "icon-alert", true)}
            ${this.commandKey("panic", "icon-thief", true)}
          </div>

          <div class="keys digits">
            <div class="keypad_button_row">${this.key("1")}${this.key("2")}${this.key("3")}</div>
            <div class="keypad_button_row">${this.key("4")}${this.key("5")}${this.key("6")}</div>
            <div class="keypad_button_row">${this.key("7")}${this.key("8")}${this.key("9")}</div>
            <div class="keypad_button_row">${this.key("*", "star")}${this.key("0")}${this.key("#", "pound")}</div>
          </div>

          <div class="keys">
            ${this.commandKey("stay", "icon-stay_away")}
            ${this.commandKey("away", "icon-stay_empty")}
            ${this.commandKey("chime", "icon-bell")}
            ${this.commandKey("reset", "icon-refresh")}
            ${this.commandKey("exit", "icon-exit")}
          </div>
        </div>
      </div>
    `;
  }

  // A question mark while there is no data
  private statusIcon(name: string, defaultId: string, icon: string, title: string, color: string) {
    const value = this.lastValue(this.idOf("sensor_" + name, defaultId));
    const noData = value === undefined;
    return html`<i class="keypad-icon ${noData ? "no-data" : icon}" id="${name}_icon"
      title="${title}${noData ? ": no data" : ""}" style="color: var(--sensor${value ? color : "off"})"></i>`;
  }

  private key(key: string, name = key) {
    const label = key == "*" ? html`<i class="keypad-icon icon-star"></i>` : key;
    return html`<button type="button" title="${key}" @click="${() => this.send(key)}">${label}${this.keyText(name, KEY_TEXTS[name])}</button>`;
  }

  // Like on a real keypad these keys must be held, so that a stray tap does nothing.
  // The layout can turn that off with hold_..., but not for the emergency keys.
  private commandKey(name: string, icon: string, emergency = false) {
    const label = name[0].toUpperCase() + name.slice(1);
    const content = html`<i class="keypad-icon ${icon}"></i>${this.keyText(name, KEY_TEXTS[name])}`;
    const press = () => this.send(this.command(name));
    if (!emergency && (!(this.config["hold_" + name] ?? true) || this.command(name) === ""))
      return html`
        <div class="keypad_button_row">
          <button type="button" class="${name}" title="${label}" @click="${press}">${content}</button>
        </div>`;

    const hold = this.holdHandler(label, press);
    return html`
      <div class="keypad_button_row">
        <button type="button" class="hold ${name}" title="${label}: hold for 2 seconds"
          @pointerdown="${hold}" @keydown="${hold}" @contextmenu="${this.noMenu}">${content}</button>
      </div>`;
  }

  private command(name: string) {
    return this.config["cmd_" + name] ?? COMMANDS[name];
  }

  // A font only works when it is defined outside of the element
  createRenderRoot() {
    const sheet = (icons as CSSResult).styleSheet ?? (icons as CSSStyleSheet);
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets.push(sheet);
    return super.createRenderRoot();
  }

  static get styles() {
    return [cssCommon, cssKeypad];
  }
}

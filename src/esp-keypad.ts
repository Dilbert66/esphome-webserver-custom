import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AlarmKeypad } from "./alarm-keypad";
import cssCommon from "./css/alarm_keypad";
import cssKeypad from "./css/esp_keypad";

// Shades of the usual status colors that are easy to see in both light and dark mode
const STATUS_COLORS = { green: "var(--sensorok)", red: "var(--sensorarmed)", orange: "var(--sensortrouble)" };

// The function buttons that must be held unless the layout says otherwise
const HOLD_KEYS = ["A", "B", "C", "D"];

@customElement("esp-keypad")
export class keyPad extends AlarmKeypad {
  protected defaultVibration = 50;

  render() {
    const c = this.config;
    const functionColumn = this.column(["A", "B", "C", "D"], "H");
    return html`
      <div class="container" color-scheme="${this.scheme}">
        <div class="keypad">
          <div class="keypad_title">Partition: ${this.current_partition}</div>
          ${c.view_display ?? true ? this.renderDisplay() : ""}
          ${c.view_status ? this.statusRow(["A", "B", "C", "D"]) : ""}
          ${c.view_status2 ?? c.view_status_2 ? this.statusRow(["E", "F", "G", "H"]) : ""}
          ${c.view_pad ?? true
            ? html`<div class="pad">
                ${c.button_left ? functionColumn : ""}
                ${this.column(["1", "4", "7", "*"], "E")}
                ${this.column(["2", "5", "8", "0"], "F")}
                ${this.column(["3", "6", "9", "#"], "G")}
                ${c.button_left ? "" : functionColumn}
              </div>`
            : ""}
        </div>
      </div>
    `;
  }

  private statusRow(names: string[]) {
    return html`<div class="status_row">${names.map((name) => this.status(name))}</div>`;
  }

  // The icon is a question mark while there is no data
  private status(name: string) {
    const c = this.config;
    const label = c["status_" + name] ?? "";
    const id = this.idOf("sensor_" + name);
    if (!id) return html`<div class="status"><span class="icon-label">${label}</span></div>`;

    const value = this.lastValue(id);
    let icon = "mdi:help-circle-outline";
    let color = "";
    if (value) {
      icon = c[`status_${name}_on_icon`] ?? "mdi:check-circle-outline";
      color = c[`status_${name}_color`] ?? "green";
      color = STATUS_COLORS[color] ?? color;
    } else if (value !== undefined) {
      icon = c[`status_${name}_off_icon`] ?? "mdi:circle-outline";
    }
    return html`
      <div class="status" style="color:${color}" title="${label}${value === undefined ? ": no data" : ""}">
        <span class="icon-label">${label}</span>
        <iconify-icon icon="${icon}" height="20px"></iconify-icon>
      </div>`;
  }

  private column(keys: string[], bottomKey: string) {
    const all = this.config.view_bottom ? [...keys, bottomKey] : keys;
    return html`<div class="column">${all.map((key) => (/[A-H]/.test(key) ? this.functionKey(key) : this.digitKey(key)))}</div>`;
  }

  private digitKey(key: string) {
    const name = { "*": "star", "#": "pound" }[key] || key;
    return html`<button type="button" class="digit" title="${key}" @click="${() => this.send(key)}"
      >${key}${this.keyText(name)}</button>`;
  }

  private functionKey(name: string) {
    const c = this.config;
    const label = c["button_" + name] ?? "";
    const command = c["cmd_" + name];
    const disabled = Boolean(c["button_disabled_" + name] || command == "disabled");
    const press = () => {
      if (command == null || command === "") return;
      if (!c["confirm_" + name] || this.confirmed(label)) this.send(command);
    };
    // Holding a button takes the place of the confirmation
    const hold = c["hold_" + name] ?? (HOLD_KEYS.includes(name) && !c["confirm_" + name]);
    if (hold && command != null && command !== "" && !disabled) {
      const press = this.holdHandler(label || name, () => this.send(command));
      return html`<button type="button" class="hold" title="${label}: hold for 2 seconds"
        @pointerdown="${press}" @keydown="${press}" @contextmenu="${this.noMenu}">${label}</button>`;
    }
    return html`<button type="button" class="${disabled ? "disabled" : ""}" ?disabled="${disabled}" title="${label}"
      @click="${press}">${label}</button>`;
  }

  static get styles() {
    return [cssCommon, cssKeypad];
  }
}

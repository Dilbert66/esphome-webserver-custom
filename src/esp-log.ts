import { html, css, LitElement } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import cssButton from "./css/button";
import cssReset from "./css/reset";
import cssTab from "./css/tab";
import {isJson,encrypt,decrypt} from "./esp-crypt";

interface recordConfig {
  type: string;
  level: string;
  tag: string;
  detail: string;
  when: string;
}

@customElement("esp-log")
export class DebugLog extends LitElement {
  @property({ type: Number }) rows = 10;
  @property({ type: String }) scheme = "";
  @state() logs: recordConfig[] = [];
  @state() paused: boolean = false;

  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();
    window.source?.addEventListener("log", (e: Event) => {
      const messageEvent = e as MessageEvent;
      var data=messageEvent.data;
      if (isJson(data))
         data=JSON.parse(data);
      if (data['iv'] != null) data=decrypt(data);

      const d: String = data;
      let parts = d.slice(10, d.length - 4).split(":");
      let tag = parts.slice(0, 2).join(":");
      let detail = d.slice(12 + tag.length, d.length - 4);
      const types: Record<string, string> = {
        "[1;31m": "e",
        "[0;33m": "w",
        "[0;32m": "i",
        "[0;35m": "c",
        "[0;36m": "d",
        "[0;37m": "v",
      };
      const record = {
        type: types[d.slice(0, 7)],
        level: d.slice(7, 10),
        tag: tag,
        detail: detail,
        when: new Date().toTimeString().split(" ")[0],
      } as recordConfig;
      if (!this.paused) {
        this.logs.push(record);
        this.logs = this.logs.slice(-this.rows);
      }
    });
  }

  render() {

    return html`
      <div 
        class="tab-header"
        @dblclick="${this._handleTabHeaderDblClick}"
      >
        ${this.paused ? "Debug Log (paused)" : "Debug Log"}
        <button @click="${this._handleClick}" @dblclick="${(e: Event) => e.stopPropagation()}">
          ${this.paused ? "Resume" : "Pause"}
        </button>
      </div>
      <div class="tab-container">
        <div class="logs" color-scheme="${this.scheme}">
          <div class="thead trow">
            <div>Time</div>
            <div>Level</div>
            <div>Tag</div>
            <div>Message</div>
          </div>
          <div class="tbody" @click="${this._handleClick}">
            ${this.logs.map(
              (log: recordConfig) =>
                html`
              <div class="trow ${log.type}">
                <div>${log.when}</div>
                <div>${log.level}</div>
                <div title="${log.tag}">${log.tag}</div>
                <div>${log.detail}</div>
              </div>
            `
            )}
          </div>
        </div>
      </div>
    `;
  }

  _handleTabHeaderDblClick(e: Event) {
    const doubleClickEvent = new CustomEvent('log-tab-header-double-clicked', {
      bubbles: true,
      composed: true,
    });
    e.target?.dispatchEvent(doubleClickEvent);
  }

  _handleClick(e: Event) {
    // Selecting text to copy it isn't a click
    if (e.currentTarget.classList.contains("tbody") && String(window.getSelection())) return;
    this.paused = !this.paused;
  }

  static get styles() {
    return [
      cssReset,
      cssButton,
      cssTab,
      css`
        .tab-header button {
          margin: 0;
        }
        .logs {
          padding: 8px 12px;
          font-size: 13px;
          line-height: 1.4;
        }
        .trow {
          display: flex;
          gap: 8px;
          padding: 3px 0;
          font-family: ui-monospace, monospace;
        }
        .thead {
          font-weight: bold;
        }
        .tbody .trow {
          border-top: 1px solid rgba(127, 127, 127, 0.15);
        }
        .trow > div:nth-child(1) {
          flex: 0 0 64px;
        }
        .trow > div:nth-child(2) {
          flex: 0 0 40px;
        }
        .trow > div:nth-child(3) {
          flex: 0 0 130px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .trow > div:last-child {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }
        .v {
          color: #888888;
        }
        .d {
          color: #00aaaa;
        }
        .c {
          color: magenta;
        }
        .i {
          color: limegreen;
        }
        .w {
          color: yellow;
        }
        .e {
          color: #ff5252;
          font-weight: bold;
        }
        .logs[color-scheme="light"] .v {
          color: #666666;
        }
        .logs[color-scheme="light"] .d {
          color: #00767a;
        }
        .logs[color-scheme="light"] .c {
          color: #a000a0;
        }
        .logs[color-scheme="light"] .i {
          color: #1b7a1b;
        }
        .logs[color-scheme="light"] .w {
          color: #8a6100;
        }
        .logs[color-scheme="light"] .e {
          color: #c62828;
        }
        /* On a phone, the message gets a line of its own */
        @media (max-width: 600px) {
          .thead {
            display: none;
          }
          .tbody .trow:first-child {
            border-top: none;
          }
          .trow {
            flex-wrap: wrap;
            row-gap: 0;
          }
          .trow > div:nth-child(3) {
            flex: 1;
          }
          .trow > div:last-child {
            flex: 1 0 100%;
          }
        }
      `,
    ];
  }
}

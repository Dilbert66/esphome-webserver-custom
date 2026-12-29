import { LitElement, html, css, PropertyValues, nothing } from "lit";
import { customElement, state, query } from "lit/decorators.js";
import { getBasePath } from "./esp-entity-table";
import "./esp-entity-table";
import "./esp-log";
import "./esp-switch";
import "./esp-range-slider";
import "./esp-logo";
import "@keypad" // The keypad to show, chosen by the build (see vite.config.ts)
import cssReset from "./css/reset";
import cssButton from "./css/button";
import cssApp from "./css/app";
import cssTab from "./css/tab";
import * as yaml from "js-yaml"



import {encrypt,decrypt,isJson,initcrypt,cryptconf,login,logout,setLoginSettings,staysLoggedIn,loginJustTried} from "./esp-crypt";
import { currentConfig, saveConfig, resetConfig } from "./keypad-config";

window.source = new EventSource(getBasePath() + "/events");


interface Config {
  ota: boolean;
  log: boolean;
  title: string;
  comment: string;
  partitions: Number;
  keypad: boolean;
  crypt: boolean;
  cid: Number;
  token: string;
}

var partitions:Number=0;
var numbers=[];

function getRelativeTime(diff: number) {
  const mark = Math.sign(diff);

  if (diff === 0) return new Intl.RelativeTimeFormat("en").format(0, "second");

  const times = [
    { type: "year", seconds: 12 * 30 * 24 * 60 * 60 * 1000 },
    { type: "month", seconds: 30 * 24 * 60 * 60 * 1000 },
    { type: "week", seconds: 7 * 24 * 60 * 60 * 1000 },
    { type: "day", seconds: 24 * 60 * 60 * 1000 },
    { type: "hour", seconds: 60 * 60 * 1000 },
    { type: "minute", seconds: 60 * 1000 },
    { type: "second", seconds: 1000 },
  ];

  let result = "";
  const timeformat = new Intl.RelativeTimeFormat("en");
  let count = 0;
  for (let t of times) {
    const segment = Math.trunc(Math.abs(diff / t.seconds));
    if (segment > 0) {
      const part = timeformat.format(
        segment * mark,
        t.type as Intl.RelativeTimeFormatUnit
      );
      diff -= segment * t.seconds * mark;
      // remove "ago" from the first segment - if not the only one
      result +=
        count === 0 && t.type != "second" ? part.replace(" ago", " ") : part;
      if (count++ >= 1) break; // do not display detail after two segments
    }
  }
  return result;
}

@customElement("esp-app")
export default class EspApp extends LitElement {
  @state() scheme: string = "";
  @state() ping: number = 0;
  @state() connected: boolean = true;
  @state() lastUpdate: number = 0;
  @state() loginFailed: boolean = false;
  @state() configOpen: boolean = false;
  @state() configText: string = "";
  @state() configError: string = "";
  @state() otaFile: File | null = null;
  @state() otaStatus: string = "";
  @state() otaBusy: boolean = false;
  @state() otaFailed: boolean = false;
  @query("#beat")
  beat!: HTMLSpanElement;

  version: String = import.meta.env.PACKAGE_VERSION;
  config: Config = { ota: false, log: true, title: "", comment: "" ,cid: 0, token : ""};

  darkQuery: MediaQueryList = window.matchMedia("(prefers-color-scheme: dark)");

  frames = [{}, { color: "rgba(0, 196, 21, 0.75)" }, {}];

  constructor() {
    super();
    const conf = document.querySelector("script#config");
    if (conf) this.setConfig(JSON.parse(conf.innerText));
  }

 sendAck(cid) {
     let basePath = getBasePath(); 
     let data=JSON.stringify({
         'cid': cid,
         'method': "POST",
         'action': "set",
         'oid': "auth",
         'domain': "auth",
     });

    fetch(`${basePath}/api`, {
      method: "POST",
      body: encrypt(data)
    }).then((r) => {
       if (!r.ok) {
            console.log(r);
                //ev.target.renderRoot.querySelector('#el3').innerText = 'OTA upload error: '+res.statusText;
            }  else {
               // ev.target.renderRoot.querySelector('#el3').innerText = 'Uploaded ' + r.result.byteLength + ' bytes';
            }
    }).catch((error)=>console.log(error)); 

}

  setConfig(config: any) {
    if (!("log" in config)) {
      config.log = this.config.log;
    }
    this.config = config;
    partitions=config.partitions;
    document.title = config.title;

    document.title = config.title;
    document.documentElement.lang = config.lang;
// start
    var c:cryptconf={};
    c.cid=config.cid;
    c.token=config.token;
    c.seq=1;
    c.crypt=config.crypt;
    initcrypt(c);

    if (config.cid) this.sendAck(config.cid);
    if (config.cid ) 
        this.hideLoginForm();
    this.requestUpdate(); 
//end

  }

  firstUpdated(changedProperties: PropertyValues) {
    super.firstUpdated(changedProperties);
    document.getElementsByTagName("head")[0].innerHTML +=
      '<meta name=viewport content="width=device-width, initial-scale=1,user-scalable=no">';
    const l = <HTMLLinkElement>document.querySelector("link[rel~='icon']"); // Set favicon to house
    l.href =
      'data:image/svg+xml,<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg"><style>path{stroke-width:1;fill:black;stroke:black;stroke-linecap:round;stroke-linejoin:round}@media (prefers-color-scheme:dark){path{fill:white;stroke:white}}</style><path d="M1.3 18H5v10h21.8V18h3.7l-3.7-3.7V7.8h-2.4V12l-8.7-8.7L1.3 18Z"/></svg>';
    //this.scheme = this.schemeDefault();
    this.scheme=localStorage.getItem("scheme")===null?this.schemeDefault():localStorage.getItem("scheme");

    window.source.addEventListener("login", (e: MessageEvent) => setLoginSettings(JSON.parse(e.data)));
    window.source.addEventListener("ping", (e: MessageEvent) => {
      if (e.data?.length) {
//start
      let data=e.data
      if (isJson(data)) 
        data = JSON.parse(data); 
      if (data['iv'] != null) {
        data=decrypt(data);
        // The first ping after a login tells whether the keys are right
        if (loginJustTried()) this.loginFailed = !data;
      }
      if (data)
        this.setConfig(data);
        this.requestUpdate();
      }
//end
      this._updateUptime(e);
      this.lastUpdate = Date.now();

    });
    //start
      window.source?.addEventListener("ota", (e: Event) => {
      var data = e.data
      if (isJson(data)) 
        data = JSON.parse(data); 
      if (data['iv'] != null) data=decrypt(data);
       this.otaStatus = data;
       if (data=="OTA completed") 
            setTimeout(function(){location.reload();},5000);
    });  
 //end
    window.source.addEventListener("log", (e: MessageEvent) => {
      this._updateUptime(e);
      this.lastUpdate = Date.now();
    });
    window.source.addEventListener("state", (e: MessageEvent) => {
      this.lastUpdate = Date.now();
    });
    window.source.addEventListener("error", (e: Event) => {
      console.dir(e);
      //console.log("Lost event stream!")
      this.connected = false;
      this.requestUpdate();
    });
    // The device sends a ping every 10 seconds. Allow for a late one.
    setInterval(() => {
      this.connected = !!this.ping && window.source.readyState === EventSource.OPEN &&
        Date.now() - this.lastUpdate < 25000;
    }, 5000);
    document.addEventListener('entity-tab-header-double-clicked', (e) => {
      const mainElement = this.shadowRoot?.querySelector('main.flex-grid-half');
      mainElement?.classList.toggle('expanded_entity');
    });
    document.addEventListener('log-tab-header-double-clicked', (e) => {
      const mainElement = this.shadowRoot?.querySelector('main.flex-grid-half');
      mainElement?.classList.toggle('expanded_logs');
    });
//start
    var c:cryptconf={};
    c.cid=this.config.cid;
    c.token=this.config.token;
    c.seq=1;
    c.crypt=this.config.crypt;
    initcrypt(c);
  //end
  }

  schemeDefault() {
    return this.darkQuery.matches ? "dark" : "light";
  }

  updated(changedProperties: Map<string, unknown>) {
    super.updated(changedProperties);
    if (changedProperties.has("scheme")) {
      let el = document.documentElement;
      document.documentElement.style.setProperty("color-scheme", this.scheme);
      localStorage.setItem("scheme",this.scheme);
    }
    if (changedProperties.has("ping")) {
      if (!!this.ping) this.beat.animate(this.frames, 1000);
    }
  }

  uptime() {
    return `${getRelativeTime(-this.ping | 0)}`;
  }
//start
  selectFile(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (!input.files?.length) return;
    this.otaFile = input.files[0];
    this.otaStatus = "";
    this.otaFailed = false;
    input.value = ""; // so that the same file can be chosen again
  }

  renderOta() {
    if (!this.config.ota) return nothing;
    // The device sends "OTA in progress: 1024 bytes written of 4096"
    const progress = this.otaBusy && this.otaStatus.match(/(\d+) bytes written of (\d+)/);
    return html`
      <div class="tab-header">Firmware Update</div>
      <div class="tab-container">
        <div id="ota" class="card">
          <input type="file" id="ota_file" class="hide" @change="${this.selectFile}">
          <div class="ota_name">${this.otaFile ? this.otaFile.name : "No file chosen"}</div>
          <div class="card_buttons">
            <button class="outlined" ?disabled="${this.otaBusy}"
              @click="${() => this.renderRoot.querySelector("#ota_file").click()}">Choose file</button>
            <button class="primary" ?disabled="${this.otaBusy || !this.otaFile}" @click="${this.upload}">Upload</button>
          </div>
          ${progress ? html`<progress max="${progress[2]}" value="${progress[1]}"></progress>` : nothing}
          ${this.otaStatus
            ? html`<p class="${this.otaFailed ? "card_error" : "ota_status"}" role="status">${this.otaStatus}</p>`
            : nothing}
        </div>
      </div>
    `;
  }

  async upload() {
    const file = this.otaFile;
    this.otaBusy = true;
    this.otaFailed = false;
    this.otaStatus = "Uploading...";
    try {
      const res = await fetch("/update", {
        method: "POST",
        body: await file.arrayBuffer(),
        headers: { "x-filename": file.name, "x-filesize": String(file.size) },
      });
      if (!res.ok) throw new Error(res.statusText || `HTTP ${res.status}`);
      this.otaStatus = `Uploaded ${file.size} bytes. The device restarts now.`;
      this.otaFile = null;
    } catch (error) {
      console.log(error);
      this.otaFailed = true;
      // Keep the reason, if the device has sent one
      if (!/failed/i.test(this.otaStatus)) this.otaStatus = `Update failed: ${error.message}`;
    }
    this.otaBusy = false;
  }
//end

  renderLog() {

    if (!this.config.cid) return nothing;
    return this.config.log
      ? html`<section
          id="col_logs"
          class="col"
        >
          <esp-log rows="50" .scheme="${this.scheme}"></esp-log>
        </section>`
      : nothing;
  }

  renderTitle() {
    return html`
      <h1>${this.config.title || html`&nbsp;`}</h1>
      <div>
        ${[this.config.comment, `started ${this.uptime()}`]
          .filter((n) => n)
          .map((e) => `${e}`)
          .join(" · ")}
      </div>
    `;
  }

  render() {
    return html`
      <header>
        <div class="toolbar">
          <span id="cryptstate">${this.config.crypt ? "🔐" : "🔓"}</span>
          ${this.renderConfigButton()}
          ${this.renderLoginButton()}
          <a
            href="#"
            id="scheme"
            @click="${() => {
              this.scheme = this.scheme !== "dark" ? "dark" : "light";
            }}"
          >
            <iconify-icon
              icon="mdi:theme-light-dark"
              class="top-icon"
            ></iconify-icon>
          </a>
          <iconify-icon
            .icon="${!!this.connected ? "mdi:circle" : "mdi:circle-off-outline"}"
            .title="${this.uptime()}"
            class="top-icon ${!!this.connected ? "connected" : ""}"
            id="beat"
          ></iconify-icon>
        </div>

        ${this.renderTitle()}
      </header>

      ${this.renderLogin()}
      ${this.renderConfig()}
      ${this.renderConnectionLost()}

      <div class="keypad_row">
      ${this.renderKeypads()}

        </div>

      <main class="flex-grid-half ${this.config.cid && this.config.log ? "" : "no_log"}" @toggle-layout="${this._handleLayoutToggle}">
        <section
          id="col_entities"
          class="col"          
        >
          <esp-entity-table .scheme="${this.scheme}"></esp-entity-table>
          ${this.renderOta()}
        </section>

        ${this.renderLog()}
      </main>
    `
  }



  private _updateUptime(e: MessageEvent) {
    if (e.lastEventId) {
      this.ping = parseInt(e.lastEventId);
      this.connected = true;
      this.requestUpdate();
    }
  }
//start


 sendConfig(config) {
     let basePath = getBasePath(); 
     let data=JSON.stringify({
            'config': config,
            'method': "POST",
            'action': "set",
            'oid': "alarm_panel",
            'domain': "alarm_panel"
     });
    fetch(`${basePath}/api`, {
      method: "POST",
      body: encrypt(data)
    }).then((r) => {
       if (!r.ok) {
            console.log(r);
                //ev.target.renderRoot.querySelector('#el3').innerText = 'OTA upload error: '+res.statusText;
            }  else {
               // ev.target.renderRoot.querySelector('#el3').innerText = 'Uploaded ' + r.result.byteLength + ' bytes';
            }
    }).catch((error)=>console.log(error)); 

}

hideLoginForm() {
        this.renderRoot.querySelector('#login').className=""  
        this.renderRoot.querySelector('#login').classList.add("hide");
         
}
showLoginForm() {
        this.renderRoot.querySelector('#login').className="" 
      
}


toggleLoginForm() {
        if (this.renderRoot.querySelector('#login').classList=="hide")
            this.renderRoot.querySelector('#showlogin').innerText="Hide Login"; 
        else
            this.renderRoot.querySelector('#showlogin').innerText="Login"; 
        
        this.renderRoot.querySelector('#login').classList.toggle("hide");
      
}


  confirmLogout() {
      if (confirm("Log out?")) logout();
  }

  renderConfigButton() {
      if (this.config.cid==0) return nothing;
      return html`<button id="showedit" @click="${this.configOpen ? this.closeConfig : this.openConfig}"><iconify-icon icon="mdi:cog"></iconify-icon>Config</button>`;
  }

  renderLoginButton() {
      if ( this.config.cid ) {

          return html`<button id="logout" @click="${this.confirmLogout}"><iconify-icon icon="mdi:logout"></iconify-icon>Logout</button>`;  
   }  else {
          return html`<button id="showlogin" @click="${this.toggleLoginForm}">Login</button>`;
   }
      
  }

  renderKeypads() {
         if (!this.config.keypad ) return nothing;
         numbers=[];
          for (let i=1; i<=partitions;i++) {
                numbers.push(i);
            }
           return html`
        ${numbers.map(num => html`<div class="keypad"><esp-keypad .current_partition=${num} .scheme="${this.scheme}" .offline=${!this.connected}></esp-keypad></div>`)}`;
  }  


    openConfig() {
        const config = currentConfig();
        this.configText = config ? yaml.dump(config) : "";
        this.configError = "";
        this.configOpen = true;
    }

    closeConfig() {
        this.configOpen = false;
    }

    resetConfig() {
     if (confirm("Are you sure you want reset the config to default?" ) == true) {
         resetConfig();
        location.reload();

     }

    }


    renderConfig() {
        if (!this.configOpen || this.config.cid==0) return nothing;
        return html`
        <div id="config" class="card">
          <form @submit="${this.saveConfig}">
            <h3>Keypad Configuration</h3>
            <label for="config_field">Changes are saved in this browser only</label>
            <textarea id="config_field" rows="16" wrap="off" autocapitalize="none" autocomplete="off" spellcheck="false" .value="${this.configText}"></textarea>
            ${this.configError ? html`<p class="card_error" role="alert">${this.configError}</p>` : nothing}
            <div class="card_buttons">
              <button type="submit" class="primary">Save</button>
              <button type="button" @click="${this.closeConfig}">Cancel</button>
              <button type="button" class="danger" @click="${this.resetConfig}">Reset to default</button>
            </div>
          </form>
        </div>`;
    }

    saveConfig(e: Event) {
        e.preventDefault();
        let config;
        try {
            config = yaml.load(this.renderRoot.querySelector("#config_field").value);
            // An empty one is allowed. It goes back to the default.
            if (config != null && (typeof config !== "object" || Array.isArray(config)))
                throw new Error("The configuration must be a list of \"name: value\" lines");
        } catch (err) {
            this.configError = err.message;
            return;
        }
        this.configError = "";
        if (!confirm("Save this configuration?")) return;
        saveConfig(config);
        location.reload();
    }

  renderConnectionLost() {
    if (this.connected) return nothing;
    // The browser reconnects by itself, unless it has closed the event stream
    const text = window.source.readyState === EventSource.CLOSED ? "Connection lost"
      : this.ping ? "Connection lost, reconnecting..." : "Connecting...";
    return html`
      <div id="connection_lost" role="alert">
        ${text}
        <button @click="${() => location.reload()}">Reload</button>
      </div>`;
  }

 renderLogin() {

      return html`
        <div id="login" class="card">
          <form @submit="${login}">
            <h3>Alarm Panel Login</h3>
            ${this.loginFailed ? html`<p id="login_error" class="card_error" role="alert">Wrong username or password</p>` : nothing}
            <label for="username">Username</label>
            <input id="username" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">
            <label for="password">Password</label>
            <input id="password" type="password">
            <label class="login_stay"><input id="stay_logged_in" type="checkbox" ?checked="${staysLoggedIn()}"> Stay logged in</label>
            <button type="submit" class="primary">Log in</button>
          </form>
        </div>`;
  }
//end

  static get styles() {
    return [cssReset, cssButton, cssApp, cssTab,   css`
       
        .keypad_row{
          display: flex;
          flex-wrap:wrap;
          justify-content: center;
        } 

        .keypad {
          margin: 10px;
          max-width:450px;
          width: 100%;  

        }

        .card form {
          display: flex;
          flex-direction: column;
          max-width: 340px;
          margin: 24px auto;
          padding: 24px;
          text-align: left;
        }
        #config form {
          max-width: 700px;
        }
        .card h3 {
          margin: 0 0 8px;
          text-align: center;
        }
        .card label {
          margin: 12px 0 4px;
          font-size: 14px;
        }
        .card .login_stay {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 16px 0;
          cursor: pointer;
        }
        /* Phones zoom in on a box with text smaller than 16px */
        #username, #password {
          width: 100%;
          height: 44px;
          padding: 0 12px;
          font-size: 16px;
          border: 1px solid rgba(127, 127, 127, 0.5);
          border-radius: 8px;
        }
        #stay_logged_in {
          width: 18px;
          height: 18px;
          margin: 0;
        }
        #config_field {
          width: 100%;
          padding: 12px;
          font-family: ui-monospace, monospace;
          font-size: 14px;
          line-height: 1.4;
          resize: vertical;
          border: 1px solid rgba(127, 127, 127, 0.5);
          border-radius: 8px;
        }
        @media (max-width: 1024px) {
          #config_field {
            font-size: 16px;
          }
        }
        /* YAML errors point at a character in the line above */
        #config .card_error {
          text-align: left;
          font-family: ui-monospace, monospace;
        }
        .card_buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
        }
        .card button {
          height: 44px;
          margin: 0;
          padding: 0 16px;
          font-size: 15px;
          letter-spacing: normal;
          text-transform: none;
          border-radius: 8px;
        }
        .card .primary {
          color: white;
          background-color: #0277bd;
        }
        .card .primary:hover {
          background-color: #01579b;
        }
        .card .outlined {
          border: 1px solid rgba(127, 127, 127, 0.4);
        }
        #ota {
          padding: 16px;
        }
        .ota_name {
          overflow-wrap: anywhere;
        }
        .ota_status {
          margin: 12px 0 0;
          font-size: 14px;
        }
        #ota progress {
          width: 100%;
          margin-top: 16px;
        }
        .card .danger {
          margin-left: auto;
          color: #e53935;
        }
        .card button:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .card_error {
          margin: 8px 0 0;
          padding: 8px 12px;
          font-size: 14px;
          text-align: center;
          border: 1px solid #d32f2f;
          border-radius: 8px;
          background-color: rgba(211, 47, 47, 0.15);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .toolbar {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        #cryptstate {
          margin-right: auto;
          padding-left: 8px;
        }
        .toolbar button {
          margin: 0;
          padding: 10px 8px;
        }
        .toolbar button iconify-icon {
          float: none;
          margin-right: 4px;
          font-size: 18px;
          vertical-align: middle;
          color: inherit;
        }
        /* At the bottom, over the page, so that the keypad buttons don't move */
        #connection_lost {
          position: fixed;
          z-index: 10;
          bottom: 16px;
          left: 50%;
          transform: translateX(-50%);
          width: max-content;
          max-width: calc(100% - 32px);
          padding: 8px 8px 8px 16px;
          color: white;
          background-color: #b71c1c;
          border-radius: 8px;
        }
        #connection_lost button {
          margin: 0 0 0 8px;
          color: white;
          text-decoration: underline;
        }

        .right {
          float: right;
        }
        .hide { 
            display: none;
        }        
      `
    ];
  }
}

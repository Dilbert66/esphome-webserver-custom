import { Utf8,WordArray} from 'crypto-es/lib/core.js';
import { Base64 } from 'crypto-es/lib/enc-base64.js';
import { AES } from 'crypto-es/lib/aes.js';
import { CBC,Pkcs7} from 'crypto-es/lib/cipher-core.js';
import {HMAC} from 'crypto-es/lib/hmac.js';
import {SHA256Algo} from 'crypto-es/lib/sha256.js';
import {SHA256} from 'crypto-es/lib/sha256.js';
import { PBKDF2 } from 'crypto-es/lib/pbkdf2.js';

const KEYSIZE=32

const salt:string="77992288"; //not really unique. Just using it to expand the key. Same value preset on web server.
                              //Only for devices that don't send a "login" event.

// web_keypad looks for this text in the page, to know that it can use this method.
const LOGIN_METHOD="pbkdf2-sha256";
let loginSettings = null;

/// Handles the "login" event, which tells how the device made its keys.
export function setLoginSettings(settings) {
    loginSettings = settings;
}

/// The value that both keys are made from.
function loginSecret(username, password) {
    if (loginSettings?.method === LOGIN_METHOD) {
        // Slow on purpose, to make guessing the password slow too
        return PBKDF2(password, loginSettings.salt + username, {
            keySize: 8, iterations: loginSettings.rounds, hasher: SHA256Algo });
    }
    return username + salt + password;
}

export interface cryptvars {
    aeskey?:any;
    hmackey?:any;
    token:string;
    cid:Number;
    seq:Number;
    crypt:boolean;
}

let config: Config = {};

export function initcrypt(conf:Config){
    config=conf;
    // There are no keys until the first login
    config.aeskey=Base64.parse(savedKey("aeskey"));
    config.hmackey=Base64.parse(savedKey("hmackey"));
}

// The keys are in localStorage with "Stay logged in", otherwise in sessionStorage, which the browser forgets when the
// tab is closed.
function savedKey(name: string): string {
    return sessionStorage.getItem(name) || localStorage.getItem(name) || "";
}

function saveKeys(aeskey: string, hmackey: string, stay: boolean) {
    forgetKeys();
    const storage = stay ? localStorage : sessionStorage;
    storage.setItem("aeskey", aeskey);
    storage.setItem("hmackey", hmackey);
}

function forgetKeys() {
    for (const storage of [localStorage, sessionStorage]) {
        storage.removeItem("aeskey");
        storage.removeItem("hmackey");
    }
}

/// Whether "Stay logged in" was checked at the last login in this browser.
export function staysLoggedIn(): boolean {
    return localStorage.getItem("stay_logged_in") !== "no";
}

export function decrypt(obj) {
    if (obj instanceof Object && config.aeskey != null) {
        if ("iv" in obj) {
            var myiv=obj["iv"];
            var mydata=obj["data"];
            var hash=obj["hash"];
            var hmacHasher = HMAC.create(SHA256Algo, config.hmackey);
            hmacHasher.update(myiv);
            var sig=hmacHasher.finalize(mydata);
            var esig=Base64.stringify(sig);

            if (esig != hash) {
                console.log("Decrypt: hmac mismatch");
                return "";
            }
            var iv = Base64.parse(myiv);
            var decrypted = AES.decrypt(mydata, config.aeskey,{iv:iv,padding: Pkcs7,mode: CBC});
            try {
                var data=decrypted.toString(Utf8);
                data=data.slice(0,-1);
            } catch (e) {
                console.log("invalid utf8 data");
                return "";
            }
            if (isJson(data))
                return JSON.parse(data);
            else
                return data;
        } 
    }
    return "";
}

export function encrypt(msg) {
  if (!config.crypt || config.aeskey == null || msg=="") return msg;
    msg=msg+"\0";
    var iv = WordArray.random(16);
    var encrypted = AES.encrypt(msg,config.aeskey,{iv: iv ,padding: Pkcs7,mode: CBC});
    var eiv=Base64.stringify(iv);
    var hmacHasher = HMAC.create(SHA256Algo, config.hmackey);
    hmacHasher.update(eiv);
    if (config.token != undefined && config.token != "" && config.cid > 0) {
      hmacHasher.update(config.token);
    }
    hmacHasher.update(config.seq.toString());

    var sig=hmacHasher.finalize(encrypted.toString());
    var esig=Base64.stringify(sig);
    var out="{\"iv\":\"" +eiv + "\",\"hash\":\""+esig+"\",\"data\":\""+encrypted.toString()+"\",\"cid\":\""+config.cid+"\",\"seq\":\""+config.seq+"\"}";
    config.seq=config.seq+1;
    return out;
    
}


export function isJson(str) {
    try {
        if (str=="") return false;
        JSON.parse(str);
    } catch (e) {
        //console.log("error parsing [" + str + "]," +e);
        return false;
    }
    return true;
}

  export function logout() {
       forgetKeys();
       location.reload();
  }
  
 /// Whether the page was loaded by a login. Only true once for each login.
 export function loginJustTried(): boolean {
       const tried = sessionStorage.getItem("login_tried") !== null;
       sessionStorage.removeItem("login_tried");
       return tried;
  }

 /// Handles the submit event of the login form (Enter or the Submit button).
 export async function login(e) {
       e.preventDefault(); //Don't let the browser load the page again before the keys are saved.
       const username = this.shadowRoot.querySelector("#username").value;
       const password = this.shadowRoot.querySelector("#password").value;
       const stay = this.shadowRoot.querySelector("#stay_logged_in").checked;

       // Calculating the keys takes a few seconds on a phone. Show that first.
       // While the button is disabled, Enter does nothing either.
       const button = e.target.querySelector("button");
       button.disabled = true;
       button.innerText = "Logging in...";
       await new Promise((resolve) => setTimeout(resolve, 50));

       const key = loginSecret(username, password);

       var aesHasher = HMAC.create(SHA256Algo,key);
       var aeskey=aesHasher.finalize("aeskey"); 
       
       var hmacHasher = HMAC.create(SHA256Algo, key);
       var hmackey=hmacHasher.finalize("hmackey"); 

       saveKeys(Base64.stringify(aeskey), Base64.stringify(hmackey), stay);
       localStorage.setItem("stay_logged_in", stay ? "yes" : "no");
       sessionStorage.setItem("login_tried", "yes");
       location.reload();

  } 



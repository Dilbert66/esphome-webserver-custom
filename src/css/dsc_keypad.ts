import { css } from "lit";

export default css`
  /* The style names shared with the other keypad are tried first */
  .container[color-scheme="dark"] {
    --maingrpbgcolor: var(--maingrpbgcolordark, #111);
    --btngrpbgcolor: var(--btngrpbgcolordark, #111);
    --buttonbgcolor: var(--buttonbgcolordark, #252525);
    --buttontextcolor: var(--buttontextcolordark, #03a9f4);
    --lcdbgcolor: var(--lcdbgcolordark, #859c99);
    --lcdtextcolor: var(--lcdtextcolordark, #222);
    --bordercolor: var(--bordercolordark, #333);
    --hovercolor: var(--buttonhovercolordark, var(--hovercolordark, #444));
    --activecolor: var(--buttonactivecolordark, var(--activecolordark, #555));
    --focuscolor: var(--buttonfocuscolordark, var(--focuscolordark, #454545));
  }
  .container[color-scheme="light"] {
    --maingrpbgcolor: var(--maingrpbgcolorlight, #ddd);
    --btngrpbgcolor: var(--btngrpbgcolorlight, whitesmoke);
    --buttonbgcolor: var(--buttonbgcolorlight, #d9dcdf);
    --buttontextcolor: var(--buttontextcolorlight, #222);
    --lcdbgcolor: var(--lcdbgcolorlight, #859c99);
    --lcdtextcolor: var(--lcdtextcolorlight, #222);
    --bordercolor: var(--bordercolorlight, #bbb);
    --hovercolor: var(--buttonhovercolorlight, var(--hovercolorlight, #c0c0c0));
    --activecolor: var(--buttonactivecolorlight, var(--activecolorlight, #d0d0d0));
    --focuscolor: var(--buttonfocuscolorlight, var(--focuscolorlight, #c5c5c5));
  }

  .container {
    container-type: inline-size;
    padding: 4px;
    background-color: var(--maingrpbgcolor);
  }

  .keypad-icon {
    /* use !important to prevent issues with browser extensions that change fonts */
    font-family: "keypad_icons" !important;
    font-size: 1rem;
    font-style: normal;
    font-weight: normal;
    line-height: 1;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  .no-data {
    font-family: "Arial" !important;
    font-weight: bold;
    text-align: center;
  }
  .no-data:before {
    content: "?";
  }
  .icon-star:before {
    content: "\\e905";
  }
  .icon-ac:before {
    content: "\\e90d";
  }
  .icon-trouble:before {
    content: "\\e90e";
  }
  .icon-armed:before {
    content: "\\e90f";
  }
  .icon-check:before {
    content: "\\e910";
  }
  .icon-thief:before {
    content: "\\e90b";
  }
  .icon-alert:before {
    content: "\\e90c";
  }
  .icon-flame:before {
    content: "\\e907";
  }
  .icon-stay_away:before {
    content: "\\e904";
  }
  .icon-stay_empty:before {
    content: "\\e903";
  }
  .icon-bell:before {
    content: "\\e900";
  }
  .icon-refresh:before {
    content: "\\e902";
  }
  .icon-exit:before {
    content: "\\e901";
  }

  #lcd_container {
    display: flex;
    gap: 6px;
    margin-bottom: 4px;
    padding: 8px;
    border: 1px solid var(--bordercolor);
    border-radius: 10px;
    background-color: var(--btngrpbgcolor);
  }
  .lcd {
    flex: 1;
    min-width: 0;
  }
  .status_icons {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    gap: 4px;
  }

  /* three groups of keys that shrink with the keypad */
  #buttons_area {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 3.2fr) minmax(0, 1fr);
    gap: 4px;
  }
  .keys {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 4px;
    border: 1px solid var(--bordercolor);
    border-radius: 8px;
    background-color: var(--btngrpbgcolor);
  }
  .keypad_button_row {
    flex: 1;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 4px;
  }

  button {
    border-width: 2px;
    border-radius: 1rem;
    font-size: 1rem;
    font-weight: bold;
  }
  .digits button {
    font-size: 1.25rem;
  }

  /* the tint is a background image so that the hover and active colors still show */
  .fire,
  .panic {
    color: var(--sensorarmed);
    border-color: var(--sensorarmed);
    background-image: linear-gradient(rgba(229, 57, 53, 0.15), rgba(229, 57, 53, 0.15));
  }
  .alert {
    color: var(--sensortrouble);
    border-color: var(--sensortrouble);
    background-image: linear-gradient(rgba(255, 167, 38, 0.15), rgba(255, 167, 38, 0.15));
  }
`;

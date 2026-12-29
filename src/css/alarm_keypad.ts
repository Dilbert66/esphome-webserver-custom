import { css } from "lit";

/// Styles that the keypads have in common
export default css`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  :host {
    display: block;
    position: relative;
  }

  .container {
    border-radius: 15px;
    border: 1px solid var(--bordercolor);
  }
  .container[color-scheme="dark"] {
    --sensoroff: var(--sensoroffcolordark, var(--sensoroffdark, #8a8a8a));
    --sensorok: var(--sensorokcolordark, #4cd964);
    --sensortrouble: var(--sensortroublecolordark, #ffa726);
    --sensorarmed: var(--sensorarmedcolordark, #ff5252);
  }
  .container[color-scheme="light"] {
    --sensoroff: var(--sensoroffcolorlight, var(--sensorofflight, #6b6b6b));
    --sensorok: var(--sensorokcolorlight, #2e7d32);
    --sensortrouble: var(--sensortroublecolorlight, #b36b00);
    --sensorarmed: var(--sensorarmedcolorlight, #d32f2f);
  }

  .keypad_title {
    padding: 4px;
    text-align: center;
  }

  .lcd {
    container-type: inline-size;
    position: relative;
    padding: 10px 0;
    border: 1px solid var(--bordercolor);
    border-radius: 8px;
    background-color: var(--lcdbgcolor);
    color: var(--lcdtextcolor);
  }
  /* 16 character display: both lines share one left edge, sized to fit the lcd width */
  .lcd_lines {
    font-family: ui-monospace, "Roboto Mono", "DejaVu Sans Mono", Menlo, Consolas, monospace;
    font-size: clamp(0.7rem, 9.4cqi, 1.35rem);
    line-height: 1.5;
    width: max-content;
    min-width: 16ch;
    max-width: 100%;
    margin: 0 auto;
    overflow-x: auto;
    text-align: left;
  }
  .lcd_lines div {
    white-space: pre;
    height: 1.5em;
  }
  #beeps {
    position: absolute;
    right: 8px;
    bottom: -9px;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px;
    height: 18px;
    border-radius: 9px;
    font-size: 0.75rem;
    font-weight: bold;
    background-color: #ffa726;
    color: #000;
  }

  button {
    width: 100%;
    min-width: 0;
    min-height: 44px;
    padding: 2px 0;
    overflow: hidden;
    border: 1px solid var(--bordercolor);
    background-color: var(--buttonbgcolor);
    color: var(--buttontextcolor);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease-in-out;
  }
  button:hover {
    background-color: var(--hovercolor);
  }
  button:focus {
    background-color: var(--focuscolor);
  }
  button:active {
    background-color: var(--activecolor);
  }

  .keypad_cmd_text {
    margin-top: 2px;
    font-size: clamp(7px, 3.4cqi, 11px); /* smaller on narrow keypads */
    font-weight: normal;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

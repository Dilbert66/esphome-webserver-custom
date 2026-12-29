import { css } from "lit";

export default css`
  /* The style names shared with the other keypad are tried first */
  .container[color-scheme="dark"] {
    --hovercolor: var(--buttonhovercolordark, var(--hovercolordark, #303030));
    --focuscolor: var(--buttonfocuscolordark, var(--focuscolordark, #404040));
    --activecolor: var(--buttonactivecolordark, var(--activecolordark, #505050));
    --buttonbgcolor: var(--buttonbgcolordark, #252525);
    --buttontextcolor: var(--buttontextcolordark, #03a9f4);
    --lcdbgcolor: var(--lcdbgcolordark, #888);
    --lcdtextcolor: var(--lcdtextcolordark, #000);
    --bordercolor: var(--bordercolordark, #555);
    --sensorlabelcolor: var(--sensorlabelcolordark);
  }
  .container[color-scheme="light"] {
    --hovercolor: var(--buttonhovercolorlight, var(--hovercolorlight, #eee));
    --focuscolor: var(--buttonfocuscolorlight, var(--focuscolorlight, #ddd));
    --activecolor: var(--buttonactivecolorlight, var(--activecolorlight, #999));
    --buttonbgcolor: var(--buttonbgcolorlight, #f5f5f5);
    --buttontextcolor: var(--buttontextcolorlight, #222);
    --lcdbgcolor: var(--lcdbgcolorlight, #ccc);
    --lcdtextcolor: var(--lcdtextcolorlight, #222);
    --bordercolor: var(--bordercolorlight, #898e94);
    --sensorlabelcolor: var(--sensorlabelcolorlight);
  }

  .container {
    padding: 8px 12px 12px;
  }
  .keypad {
    container-type: inline-size;
    max-width: 380px;
    margin: auto;
  }
  .lcd {
    margin-bottom: 14px;
  }

  /* equal columns that shrink with the keypad */
  .status_row,
  .pad {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .status_row {
    margin-bottom: 12px;
  }
  .status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-height: 34px;
    color: var(--sensoroff);
  }
  /* the label has the color of its icon unless sensorlabelcolor is set */
  .icon-label {
    font-size: 10px;
    text-transform: uppercase;
    color: var(--sensorlabelcolor, inherit);
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  button {
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 500;
    text-transform: uppercase;
  }
  .digit {
    font-size: 1.25rem;
  }
  .disabled {
    border-color: transparent;
    background-color: transparent;
    cursor: default;
    pointer-events: none;
  }
`;

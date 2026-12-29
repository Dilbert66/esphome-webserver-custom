import { css } from "lit";

export default css`
  :host {
    position: relative;
  }
  .abutton {
    min-width: 44px;
    height: 36px;
    margin: 0;
    padding: 0 12px;
    font-size: 14px;
    letter-spacing: normal;
    text-transform: none;
    border: 1px solid rgba(127, 127, 127, 0.4);
    border-radius: 8px;
  }
  .entity-row {
    display: flex;
    align-items: center;
    column-gap: 12px;
    min-height: 44px;
    padding: 4px 12px;
    box-sizing: border-box;
    position: relative;
    transition: all 0.3s ease-out 0s;
  }
  .entity-row + .entity-row {
    border-top: 1px solid rgba(127, 127, 127, 0.15);
  }
  .entity-row.expanded {
    min-height: 240px;
  }
  .entity-row iconify-icon {
    vertical-align: middle;
  }
  .icon {
    flex: 0 0 24px;
    color: #44739e;
  }
  .name {
    flex: 1 1 35%;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .control {
    flex: 0 1 auto;
    max-width: 70%;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    text-align: right;
    overflow-wrap: anywhere;
  }
  .control.wide {
    flex: 1 1 55%;
  }
  /* The slider shows its value above it */
  esp-range-slider {
    margin-top: 8px;
    white-space: nowrap;
    overflow-wrap: normal;
  }
  .range {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .range label {
    font-size: 14px;
    opacity: 0.7;
  }
  .binary_sensor_off {
    color: rgba(127, 127, 127, 0.7);
  }
  .singlebutton-row {
    display: flex;
    justify-content: center;
    margin-top: 12px;
  }
  .climate-wrap {
    width: 100%;
    text-align: left;
  }
  .climate-row {
    display: flex;
    align-items: center;
    min-height: 40px;
  }
  .climate-row > label {
    flex: 0 0 100px;
  }
  /* On a phone, the wide controls get a line of their own */
  @media (max-width: 600px) {
    .entity-row.wide {
      flex-wrap: wrap;
      row-gap: 4px;
      padding-bottom: 10px;
    }
    .entity-row.wide .name {
      flex: 1 1 60%;
      padding-top: 6px;
    }
    .entity-row.wide .control {
      flex: 1 0 100%;
      max-width: none;
    }
  }

  input[type="color"]::-webkit-color-swatch-wrapper {
    padding: 0 !important;
  }
`;

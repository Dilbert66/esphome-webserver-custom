import { html, css, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";

/// Graph of the last values of a sensor, drawn behind its row.
@customElement("esp-entity-chart")
export class ChartElement extends LitElement {
  @property({ type: Array }) chartdata: number[] = [];

  render() {
    const values = this.chartdata.filter((v) => Number.isFinite(v));
    if (!values.length) return nothing;

    const min = Math.min(...values);
    const max = Math.max(...values);
    // The drawing is 100 by 100 and stretched to size. The margin keeps the dots inside.
    const points = values.map((v, i) => [
      values.length > 1 ? 1 + (98 * i) / (values.length - 1) : 50,
      max > min ? 5 + (90 * (max - v)) / (max - min) : 50,
    ]);
    const label = (v: number) => String(Number(v.toPrecision(7)));

    return html`
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M${points.join("L")}" />
        <path class="dots" d="${points.map((p) => `M${p}h0`).join("")}" />
      </svg>
      <div>
        <span>${label(max)}</span>
        ${max > min ? html`<span>${label(min)}</span>` : nothing}
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        position: absolute;
        left: 24px;
        height: 42px !important;
        width: calc(100% - 42px);
        z-index: -100;
        opacity: 0.1;
        display: flex;
      }
      :host-context(.expanded) {
        height: 240px !important;
        opacity: 0.5;
      }
      svg {
        flex: 1;
        min-width: 0;
        height: 100%;
      }
      path {
        fill: none;
        stroke: #36a2eb;
        stroke-width: 1px;
        stroke-linejoin: round;
        vector-effect: non-scaling-stroke;
      }
      .dots {
        stroke-width: 6px;
        stroke-linecap: round;
      }
      div {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding-left: 6px;
        font-size: 12px;
      }
    `;
  }
}

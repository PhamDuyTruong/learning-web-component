/**
 * ====================================================================
 * NovaDivider — Component đường kẻ phân cách
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-divider></nova-divider>
 * <nova-divider>OR</nova-divider>
 * <nova-divider orientation="vertical"></nova-divider>
 *
 * ATTRIBUTES:
 * - orientation: "horizontal" | "vertical"
 * - variant: "solid" | "dashed" | "dotted"
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaDivider extends NovaBaseComponent {
  static get observedAttributes() {
    return ['orientation', 'variant'];
  }

  get orientation() { return this.getAttribute('orientation') || 'horizontal'; }
  get variant() { return this.getAttribute('variant') || 'solid'; }

  styles() {
    return `
      :host {
        display: flex;
        align-items: center;
        font-family: var(--nova-font-family);
      }

      :host([orientation="vertical"]) {
        flex-direction: column;
        align-self: stretch;
        width: auto;
      }

      .divider {
        display: flex;
        align-items: center;
        width: 100%;
      }

      .divider--vertical {
        flex-direction: column;
        height: 100%;
        width: auto;
        min-height: 1.5em;
      }

      .divider__line {
        flex: 1;
      }

      .divider--horizontal .divider__line {
        height: 0;
        border-top: 1px var(--nova-color-divider);
      }

      .divider--vertical .divider__line {
        width: 0;
        border-left: 1px var(--nova-color-divider);
      }

      .divider--solid .divider__line { border-style: solid; }
      .divider--dashed .divider__line { border-style: dashed; }
      .divider--dotted .divider__line { border-style: dotted; }

      .divider__text {
        padding: 0 var(--nova-spacing-md);
        font-size: var(--nova-font-size-xs);
        color: var(--nova-color-text-secondary);
        white-space: nowrap;
        font-weight: var(--nova-font-weight-medium);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .divider--vertical .divider__text {
        padding: var(--nova-spacing-sm) 0;
      }
    `;
  }

  render() {
    const orientation = this.orientation;
    const dir = orientation === 'vertical' ? 'vertical' : 'horizontal';

    return `
      <div class="divider divider--${dir} divider--${this.variant}" role="separator">
        <span class="divider__line"></span>
        <span class="divider__text"><slot></slot></span>
        <span class="divider__line"></span>
      </div>
    `;
  }
}

customElements.define('nova-divider', NovaDivider);

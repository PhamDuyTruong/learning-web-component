/**
 * ====================================================================
 * NovaTooltip — Component chú thích nổi
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-tooltip text="This is a tooltip">
 *   <nova-button>Hover me</nova-button>
 * </nova-tooltip>
 *
 * <nova-tooltip text="Bottom tooltip" position="bottom">
 *   <span>Hover for info</span>
 * </nova-tooltip>
 *
 * ATTRIBUTES:
 * - text: Nội dung tooltip
 * - position: "top" | "bottom" | "left" | "right"
 * - delay: delay trước khi hiện (ms), default 200
 *
 * KHÁI NIỆM MỚI:
 * ----------------
 * 1. CSS positioning — Absolute/relative cho floating UI
 * 2. Arrow indicator bằng CSS borders (border trick)
 * 3. Delay & debounce — UX pattern tránh tooltip nhấp nháy
 * 4. Accessibility — role="tooltip", aria-describedby
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaTooltip extends NovaBaseComponent {
  static get observedAttributes() {
    return ['text', 'position', 'delay'];
  }

  get position() { return this.getAttribute('position') || 'top'; }
  get delay() { return parseInt(this.getAttribute('delay') || '200', 10); }

  styles() {
    return `
      :host {
        display: inline-flex;
        position: relative;
      }

      .tooltip-trigger {
        display: inline-flex;
      }

      .tooltip {
        position: absolute;
        background: var(--nova-color-text-primary);
        color: var(--nova-color-text-inverse);
        font-family: var(--nova-font-family);
        font-size: var(--nova-font-size-xs);
        font-weight: var(--nova-font-weight-medium);
        padding: var(--nova-spacing-xs) var(--nova-spacing-sm);
        border-radius: var(--nova-radius-sm);
        white-space: nowrap;
        pointer-events: none;
        opacity: 0;
        visibility: hidden;
        transition: opacity var(--nova-transition-fast), visibility var(--nova-transition-fast);
        z-index: var(--nova-z-tooltip);
        line-height: var(--nova-line-height-normal);
      }

      .tooltip--visible {
        opacity: 1;
        visibility: visible;
      }

      /* Arrow — tạo mũi tên bằng CSS border trick */
      .tooltip::after {
        content: '';
        position: absolute;
        border: 5px solid transparent;
      }

      /* Position: top */
      .tooltip--top {
        bottom: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
      }
      .tooltip--top::after {
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border-top-color: var(--nova-color-text-primary);
      }

      /* Position: bottom */
      .tooltip--bottom {
        top: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
      }
      .tooltip--bottom::after {
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        border-bottom-color: var(--nova-color-text-primary);
      }

      /* Position: left */
      .tooltip--left {
        right: calc(100% + 8px);
        top: 50%;
        transform: translateY(-50%);
      }
      .tooltip--left::after {
        left: 100%;
        top: 50%;
        transform: translateY(-50%);
        border-left-color: var(--nova-color-text-primary);
      }

      /* Position: right */
      .tooltip--right {
        left: calc(100% + 8px);
        top: 50%;
        transform: translateY(-50%);
      }
      .tooltip--right::after {
        right: 100%;
        top: 50%;
        transform: translateY(-50%);
        border-right-color: var(--nova-color-text-primary);
      }
    `;
  }

  render() {
    const text = this.getAttribute('text') || '';
    const pos = this.position;

    return `
      <div class="tooltip-trigger" id="trigger">
        <slot></slot>
      </div>
      <div class="tooltip tooltip--${pos}" id="tooltip" role="tooltip">
        ${text}
      </div>
    `;
  }

  onRendered() {
    const trigger = this.shadowRoot.getElementById('trigger');
    const tooltip = this.shadowRoot.getElementById('tooltip');
    if (!trigger || !tooltip) return;

    let showTimeout;

    trigger.addEventListener('mouseenter', () => {
      showTimeout = setTimeout(() => {
        tooltip.classList.add('tooltip--visible');
      }, this.delay);
    });

    trigger.addEventListener('mouseleave', () => {
      clearTimeout(showTimeout);
      tooltip.classList.remove('tooltip--visible');
    });

    trigger.addEventListener('focusin', () => {
      tooltip.classList.add('tooltip--visible');
    });

    trigger.addEventListener('focusout', () => {
      tooltip.classList.remove('tooltip--visible');
    });
  }
}

customElements.define('nova-tooltip', NovaTooltip);

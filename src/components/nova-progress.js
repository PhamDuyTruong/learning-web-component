/**
 * ====================================================================
 * NovaProgress — Component thanh tiến trình
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-progress value="60"></nova-progress>
 * <nova-progress value="80" variant="success" show-label></nova-progress>
 * <nova-progress value="30" size="lg" striped animated></nova-progress>
 * <nova-progress indeterminate></nova-progress>
 *
 * ATTRIBUTES:
 * - value: 0-100
 * - variant: "primary" | "success" | "warning" | "danger"
 * - size: "sm" | "md" | "lg"
 * - show-label: hiện phần trăm
 * - striped: hiệu ứng sọc
 * - animated: sọc chuyển động
 * - indeterminate: loading vô hạn
 *
 * KHÁI NIỆM:
 * -----------
 * CSS animations và gradients cho visual feedback
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaProgress extends NovaBaseComponent {
  static get observedAttributes() {
    return ['value', 'variant', 'size', 'show-label', 'striped', 'animated', 'indeterminate'];
  }

  get value() { return Math.min(100, Math.max(0, parseInt(this.getAttribute('value') || '0', 10))); }
  get variant() { return this.getAttribute('variant') || 'primary'; }
  get size() { return this.getAttribute('size') || 'md'; }

  styles() {
    return `
      :host {
        display: block;
        font-family: var(--nova-font-family);
      }

      .progress-wrapper {
        display: flex;
        align-items: center;
        gap: var(--nova-spacing-sm);
      }

      .progress {
        flex: 1;
        background: var(--nova-color-bg-tertiary);
        border-radius: var(--nova-radius-full);
        overflow: hidden;
      }

      .progress--sm { height: 4px; }
      .progress--md { height: 8px; }
      .progress--lg { height: 12px; }

      .progress__bar {
        height: 100%;
        border-radius: var(--nova-radius-full);
        transition: width 0.5s ease;
        position: relative;
        overflow: hidden;
      }

      .progress__bar--primary { background: var(--nova-color-primary); }
      .progress__bar--success { background: var(--nova-color-success); }
      .progress__bar--warning { background: var(--nova-color-warning); }
      .progress__bar--danger { background: var(--nova-color-danger); }

      /* Striped effect */
      :host([striped]) .progress__bar::after {
        content: '';
        position: absolute;
        inset: 0;
        background-image: linear-gradient(
          45deg,
          rgba(255, 255, 255, 0.2) 25%,
          transparent 25%,
          transparent 50%,
          rgba(255, 255, 255, 0.2) 50%,
          rgba(255, 255, 255, 0.2) 75%,
          transparent 75%
        );
        background-size: 1rem 1rem;
      }

      :host([animated]) .progress__bar::after {
        animation: progress-stripes 1s linear infinite;
      }

      /* Indeterminate */
      :host([indeterminate]) .progress__bar {
        width: 40% !important;
        animation: indeterminate 1.5s ease-in-out infinite;
      }

      .progress__label {
        font-size: var(--nova-font-size-xs);
        font-weight: var(--nova-font-weight-semibold);
        color: var(--nova-color-text-secondary);
        min-width: 3ch;
        text-align: right;
      }

      @keyframes progress-stripes {
        from { background-position: 1rem 0; }
        to { background-position: 0 0; }
      }

      @keyframes indeterminate {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(350%); }
      }
    `;
  }

  render() {
    const value = this.value;
    const showLabel = this.hasAttribute('show-label');
    const indeterminate = this.hasAttribute('indeterminate');

    return `
      <div class="progress-wrapper" role="progressbar"
           aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100">
        <div class="progress progress--${this.size}">
          <div class="progress__bar progress__bar--${this.variant}"
               style="width: ${indeterminate ? '40' : value}%"></div>
        </div>
        ${showLabel && !indeterminate ? `<span class="progress__label">${value}%</span>` : ''}
      </div>
    `;
  }
}

customElements.define('nova-progress', NovaProgress);

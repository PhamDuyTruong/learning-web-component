/**
 * ====================================================================
 * NovaSpinner — Component loading spinner
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-spinner></nova-spinner>
 * <nova-spinner size="lg" variant="primary"></nova-spinner>
 * <nova-spinner label="Loading data..."></nova-spinner>
 *
 * ATTRIBUTES:
 * - size: "sm" | "md" | "lg"
 * - variant: "primary" | "secondary" | "success"
 * - label: text hiển thị dưới spinner
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaSpinner extends NovaBaseComponent {
  static get observedAttributes() {
    return ['size', 'variant', 'label'];
  }

  get size() { return this.getAttribute('size') || 'md'; }
  get variant() { return this.getAttribute('variant') || 'primary'; }

  styles() {
    return `
      :host {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: var(--nova-spacing-sm);
        font-family: var(--nova-font-family);
      }

      .spinner {
        border-radius: 50%;
        border-style: solid;
        border-color: var(--nova-color-bg-tertiary);
        animation: spin 0.75s linear infinite;
      }

      .spinner--sm { width: 20px; height: 20px; border-width: 2px; }
      .spinner--md { width: 32px; height: 32px; border-width: 3px; }
      .spinner--lg { width: 48px; height: 48px; border-width: 4px; }

      .spinner--primary { border-top-color: var(--nova-color-primary); }
      .spinner--secondary { border-top-color: var(--nova-color-secondary); }
      .spinner--success { border-top-color: var(--nova-color-success); }

      .spinner__label {
        font-size: var(--nova-font-size-sm);
        color: var(--nova-color-text-secondary);
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }
    `;
  }

  render() {
    const label = this.getAttribute('label');
    return `
      <div class="spinner spinner--${this.size} spinner--${this.variant}"
           role="status" aria-label="${label || 'Loading'}"></div>
      ${label ? `<span class="spinner__label">${label}</span>` : ''}
    `;
  }
}

customElements.define('nova-spinner', NovaSpinner);

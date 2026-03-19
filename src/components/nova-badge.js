/**
 * ====================================================================
 * NovaBadge — Component huy hiệu/nhãn nhỏ
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-badge>Default</nova-badge>
 * <nova-badge variant="success">Active</nova-badge>
 * <nova-badge variant="danger" dot>3</nova-badge>
 * <nova-badge variant="warning" pill>Warning</nova-badge>
 *
 * ATTRIBUTES:
 * - variant: "primary" | "secondary" | "success" | "danger" | "warning" | "neutral"
 * - size: "sm" | "md"
 * - pill: boolean — bo tròn hết cỡ
 * - dot: boolean — hiện chấm tròn trước text
 * - outline: boolean — chỉ viền, không fill
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaBadge extends NovaBaseComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'pill', 'dot', 'outline'];
  }

  get variant() { return this.getAttribute('variant') || 'primary'; }
  get size() { return this.getAttribute('size') || 'md'; }

  styles() {
    return `
      :host {
        display: inline-flex;
        font-family: var(--nova-font-family);
      }

      .badge {
        display: inline-flex;
        align-items: center;
        gap: var(--nova-spacing-xs);
        font-weight: var(--nova-font-weight-semibold);
        line-height: 1;
        white-space: nowrap;
        border: 1.5px solid transparent;
        transition: all var(--nova-transition-fast);
      }

      .badge--sm {
        padding: 2px var(--nova-spacing-sm);
        font-size: var(--nova-font-size-xs);
        border-radius: var(--nova-radius-sm);
      }
      .badge--md {
        padding: var(--nova-spacing-xs) var(--nova-spacing-sm);
        font-size: var(--nova-font-size-xs);
        border-radius: var(--nova-radius-sm);
      }

      :host([pill]) .badge { border-radius: var(--nova-radius-full); }

      /* Color variants — filled */
      .badge--primary { background: rgba(99, 102, 241, 0.1); color: var(--nova-color-primary); }
      .badge--secondary { background: rgba(139, 92, 246, 0.1); color: var(--nova-color-secondary); }
      .badge--success { background: rgba(16, 185, 129, 0.1); color: var(--nova-color-success-dark); }
      .badge--danger { background: rgba(239, 68, 68, 0.1); color: var(--nova-color-danger); }
      .badge--warning { background: rgba(245, 158, 11, 0.1); color: var(--nova-color-warning-dark); }
      .badge--neutral { background: var(--nova-color-bg-tertiary); color: var(--nova-color-text-secondary); }

      /* Outline variant */
      :host([outline]) .badge--primary { background: transparent; border-color: var(--nova-color-primary); }
      :host([outline]) .badge--secondary { background: transparent; border-color: var(--nova-color-secondary); }
      :host([outline]) .badge--success { background: transparent; border-color: var(--nova-color-success); }
      :host([outline]) .badge--danger { background: transparent; border-color: var(--nova-color-danger); }
      :host([outline]) .badge--warning { background: transparent; border-color: var(--nova-color-warning); }
      :host([outline]) .badge--neutral { background: transparent; border-color: var(--nova-color-border); }

      /* Dot indicator */
      .badge__dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .badge--primary .badge__dot { background: var(--nova-color-primary); }
      .badge--secondary .badge__dot { background: var(--nova-color-secondary); }
      .badge--success .badge__dot { background: var(--nova-color-success); }
      .badge--danger .badge__dot { background: var(--nova-color-danger); }
      .badge--warning .badge__dot { background: var(--nova-color-warning); }
      .badge--neutral .badge__dot { background: var(--nova-color-text-secondary); }
    `;
  }

  render() {
    const dot = this.hasAttribute('dot');
    return `
      <span class="badge badge--${this.variant} badge--${this.size}" part="badge">
        ${dot ? '<span class="badge__dot"></span>' : ''}
        <slot></slot>
      </span>
    `;
  }
}

customElements.define('nova-badge', NovaBadge);

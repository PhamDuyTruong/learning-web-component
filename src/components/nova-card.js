/**
 * ====================================================================
 * NovaCard — Component thẻ chứa nội dung
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-card>
 *   <span slot="header">Card Title</span>
 *   <p>Card content goes here...</p>
 *   <span slot="footer">Footer content</span>
 * </nova-card>
 *
 * <nova-card variant="outlined" hoverable>
 *   <img slot="media" src="image.jpg" alt="..." />
 *   <span slot="header">Image Card</span>
 *   <p>Description text</p>
 * </nova-card>
 *
 * ATTRIBUTES:
 * - variant: "elevated" | "outlined" | "filled"
 * - hoverable: boolean — thêm hiệu ứng hover
 * - clickable: boolean — toàn card có thể click
 *
 * KHÁI NIỆM MỚI — NAMED SLOTS:
 * -------------------------------
 * <slot> là cơ chế "lỗ cắm" trong Shadow DOM.
 *
 * - <slot> (default): Nhận tất cả child elements KHÔNG có attribute slot="..."
 * - <slot name="header">: Chỉ nhận elements có slot="header"
 *
 * Ví dụ:
 *   Shadow DOM:  <slot name="header"></slot> <slot></slot> <slot name="footer"></slot>
 *   Light DOM:   <span slot="header">Title</span> <p>Content</p> <span slot="footer">OK</span>
 *
 * → "Title" vào slot header, "Content" vào default slot, "OK" vào slot footer.
 *
 * QUAN TRỌNG: Content bên trong <slot> vẫn thuộc Light DOM!
 * Nghĩa là CSS từ page có thể style nó, nhưng CSS trong Shadow DOM thì KHÔNG.
 * Để style slotted content, dùng ::slotted() pseudo-element.
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaCard extends NovaBaseComponent {
  static get observedAttributes() {
    return ['variant', 'hoverable', 'clickable'];
  }

  get variant() { return this.getAttribute('variant') || 'elevated'; }

  styles() {
    return `
      :host {
        display: block;
        font-family: var(--nova-font-family);
      }

      .card {
        border-radius: var(--nova-radius-lg);
        overflow: hidden;
        transition: all var(--nova-transition-normal);
        background: var(--nova-color-bg-primary);
        color: var(--nova-color-text-primary);
      }

      /* --- VARIANT STYLES --- */
      .card--elevated {
        box-shadow: var(--nova-shadow-md);
      }
      .card--outlined {
        border: 1.5px solid var(--nova-color-border);
        box-shadow: none;
      }
      .card--filled {
        background: var(--nova-color-bg-secondary);
        box-shadow: none;
      }

      /* --- HOVERABLE --- */
      :host([hoverable]) .card {
        cursor: default;
      }
      :host([hoverable]) .card:hover {
        transform: translateY(-4px);
        box-shadow: var(--nova-shadow-lg);
      }
      :host([hoverable]) .card--outlined:hover {
        border-color: var(--nova-color-primary);
      }

      /* --- CLICKABLE --- */
      :host([clickable]) .card {
        cursor: pointer;
      }
      :host([clickable]) .card:active {
        transform: scale(0.98);
      }

      /* --- MEDIA SLOT ---
       * ::slotted() cho phép style content được project vào slot.
       * Chỉ target được DIRECT children, không thể đi sâu hơn.
       */
      ::slotted([slot="media"]) {
        display: block;
        width: 100%;
        object-fit: cover;
      }

      /* --- HEADER --- */
      .card__header {
        padding: var(--nova-spacing-lg) var(--nova-spacing-lg) 0;
      }

      ::slotted([slot="header"]) {
        display: block;
        font-size: var(--nova-font-size-xl);
        font-weight: var(--nova-font-weight-semibold);
        color: var(--nova-color-text-primary);
      }

      ::slotted([slot="subtitle"]) {
        display: block;
        font-size: var(--nova-font-size-sm);
        color: var(--nova-color-text-secondary);
        margin-top: var(--nova-spacing-xs);
      }

      /* --- BODY (default slot) --- */
      .card__body {
        padding: var(--nova-spacing-lg);
      }

      ::slotted(p) {
        color: var(--nova-color-text-secondary);
        line-height: var(--nova-line-height-normal);
        margin: 0;
      }

      /* --- FOOTER --- */
      .card__footer {
        padding: 0 var(--nova-spacing-lg) var(--nova-spacing-lg);
        display: flex;
        align-items: center;
        gap: var(--nova-spacing-sm);
      }

      /* Hide empty slots */
      .card__header:empty,
      .card__footer:empty {
        display: none;
        padding: 0;
      }
    `;
  }

  render() {
    return `
      <div class="card card--${this.variant}" part="card">
        <slot name="media"></slot>
        <div class="card__header">
          <slot name="header"></slot>
          <slot name="subtitle"></slot>
        </div>
        <div class="card__body">
          <slot></slot>
        </div>
        <div class="card__footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;
  }

  onRendered() {
    if (this.hasAttribute('clickable')) {
      const card = this.shadowRoot.querySelector('.card');
      card?.addEventListener('click', () => {
        this.emit('nova-click');
      });
    }
  }
}

customElements.define('nova-card', NovaCard);

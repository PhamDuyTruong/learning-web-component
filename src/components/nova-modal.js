/**
 * ====================================================================
 * NovaModal — Component hộp thoại (Dialog/Modal)
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-modal id="myModal">
 *   <span slot="title">Confirm Action</span>
 *   <p>Are you sure you want to continue?</p>
 *   <div slot="footer">
 *     <nova-button variant="ghost" id="cancelBtn">Cancel</nova-button>
 *     <nova-button variant="primary" id="confirmBtn">Confirm</nova-button>
 *   </div>
 * </nova-modal>
 *
 * // Mở/đóng bằng JavaScript:
 * document.getElementById('myModal').open = true;
 * document.getElementById('myModal').open = false;
 * // Hoặc dùng methods:
 * document.getElementById('myModal').show();
 * document.getElementById('myModal').hide();
 *
 * ATTRIBUTES:
 * - open: boolean — hiện/ẩn modal
 * - size: "sm" | "md" | "lg" | "full"
 * - closable: boolean (default true) — hiện nút X
 * - persistent: boolean — không đóng khi click backdrop
 *
 * EVENTS:
 * - nova-open: Modal được mở
 * - nova-close: Modal bị đóng
 *
 * KHÁI NIỆM MỚI:
 * ----------------
 * 1. Property vs Attribute — khác biệt và đồng bộ hóa
 * 2. Focus trapping — giữ focus bên trong modal (accessibility)
 * 3. Prevent scroll — khoá scroll body khi modal mở
 * 4. Animation — CSS transitions khi show/hide
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaModal extends NovaBaseComponent {
  static get observedAttributes() {
    return ['open', 'size', 'closable', 'persistent'];
  }

  /**
   * PROPERTY vs ATTRIBUTE
   * ---------------------
   * - Attribute: Luôn là string, set trong HTML: <nova-modal open>
   * - Property: Có thể là bất kỳ type nào, set qua JS: modal.open = true
   *
   * Getter/setter dưới đây ĐỒNG BỘ property ↔ attribute:
   * - Khi set property `open = true` → tự thêm attribute `open` vào HTML
   * - Khi set property `open = false` → tự xoá attribute `open` khỏi HTML
   */
  get open() { return this.hasAttribute('open'); }
  set open(val) {
    if (val) {
      this.setAttribute('open', '');
    } else {
      this.removeAttribute('open');
    }
  }

  get size() { return this.getAttribute('size') || 'md'; }
  get closable() { return !this.hasAttribute('closable') || this.getAttribute('closable') !== 'false'; }
  get persistent() { return this.hasAttribute('persistent'); }

  show() {
    this.open = true;
  }

  hide() {
    this.open = false;
  }

  onAttributeChanged(name) {
    if (name === 'open') {
      if (this.open) {
        this._onOpen();
      } else {
        this._onClose();
      }
    }
  }

  _onOpen() {
    document.body.style.overflow = 'hidden';
    this.emit('nova-open');
    requestAnimationFrame(() => {
      this.shadowRoot.querySelector('.modal__content')?.focus();
    });
  }

  _onClose() {
    document.body.style.overflow = '';
    this.emit('nova-close');
  }

  styles() {
    return `
      :host {
        font-family: var(--nova-font-family);
      }

      /* --- BACKDROP ---
       * Lớp phủ mờ phía sau modal
       */
      .modal__backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        z-index: var(--nova-z-modal-backdrop);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--nova-spacing-xl);
        opacity: 0;
        visibility: hidden;
        transition: all var(--nova-transition-normal);
      }

      :host([open]) .modal__backdrop {
        opacity: 1;
        visibility: visible;
      }

      /* --- MODAL CONTENT --- */
      .modal__content {
        background: var(--nova-color-bg-primary);
        border-radius: var(--nova-radius-xl);
        box-shadow: var(--nova-shadow-xl);
        display: flex;
        flex-direction: column;
        max-height: 90vh;
        transform: scale(0.9) translateY(20px);
        transition: transform var(--nova-transition-normal);
        outline: none;
        z-index: var(--nova-z-modal);
        overflow: hidden;
      }

      :host([open]) .modal__content {
        transform: scale(1) translateY(0);
      }

      /* Size variants */
      .modal__content--sm { width: 100%; max-width: 400px; }
      .modal__content--md { width: 100%; max-width: 560px; }
      .modal__content--lg { width: 100%; max-width: 780px; }
      .modal__content--full { width: 100%; max-width: calc(100vw - 2rem); min-height: calc(100vh - 4rem); }

      /* --- HEADER --- */
      .modal__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--nova-spacing-lg) var(--nova-spacing-xl);
        border-bottom: 1px solid var(--nova-color-divider);
        flex-shrink: 0;
      }

      ::slotted([slot="title"]) {
        font-size: var(--nova-font-size-xl) !important;
        font-weight: var(--nova-font-weight-semibold) !important;
        color: var(--nova-color-text-primary);
        margin: 0;
      }

      .modal__close {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border: none;
        background: transparent;
        border-radius: var(--nova-radius-sm);
        cursor: pointer;
        color: var(--nova-color-text-secondary);
        font-size: 1.25rem;
        transition: all var(--nova-transition-fast);
        flex-shrink: 0;
      }

      .modal__close:hover {
        background: var(--nova-color-bg-tertiary);
        color: var(--nova-color-text-primary);
      }

      /* --- BODY --- */
      .modal__body {
        padding: var(--nova-spacing-xl);
        overflow-y: auto;
        flex: 1;
        color: var(--nova-color-text-secondary);
        line-height: var(--nova-line-height-normal);
      }

      /* --- FOOTER --- */
      .modal__footer {
        padding: var(--nova-spacing-lg) var(--nova-spacing-xl);
        border-top: 1px solid var(--nova-color-divider);
        display: flex;
        justify-content: flex-end;
        gap: var(--nova-spacing-sm);
        flex-shrink: 0;
      }

      .modal__footer:empty {
        display: none;
      }
    `;
  }

  render() {
    return `
      <div class="modal__backdrop" id="backdrop" part="backdrop">
        <div class="modal__content modal__content--${this.size}" tabindex="-1" role="dialog" aria-modal="true" part="content">
          <div class="modal__header">
            <slot name="title"></slot>
            ${this.closable ? `<button class="modal__close" id="closeBtn" aria-label="Close">✕</button>` : ''}
          </div>
          <div class="modal__body">
            <slot></slot>
          </div>
          <div class="modal__footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    `;
  }

  onRendered() {
    const backdrop = this.shadowRoot.getElementById('backdrop');
    const closeBtn = this.shadowRoot.getElementById('closeBtn');

    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop && !this.persistent) {
        this.hide();
      }
    });

    closeBtn?.addEventListener('click', () => this.hide());

    this._handleKeydown = (e) => {
      if (e.key === 'Escape' && this.open && !this.persistent) {
        this.hide();
      }
    };

    document.addEventListener('keydown', this._handleKeydown);
  }

  onDisconnected() {
    if (this._handleKeydown) {
      document.removeEventListener('keydown', this._handleKeydown);
    }
    document.body.style.overflow = '';
  }
}

customElements.define('nova-modal', NovaModal);

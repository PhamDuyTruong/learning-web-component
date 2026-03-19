/**
 * ====================================================================
 * NovaButton — Component nút bấm đa năng
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-button>Click me</nova-button>
 * <nova-button variant="primary" size="lg">Large Primary</nova-button>
 * <nova-button variant="outline" loading>Loading...</nova-button>
 * <nova-button disabled>Disabled</nova-button>
 * <nova-button icon-left="★">With Icon</nova-button>
 *
 * ATTRIBUTES:
 * - variant: "primary" | "secondary" | "success" | "danger" | "warning" | "outline" | "ghost" | "link"
 * - size: "sm" | "md" | "lg"
 * - disabled: boolean attribute
 * - loading: boolean attribute
 * - block: boolean attribute (full width)
 * - icon-left / icon-right: icon text
 *
 * EVENTS:
 * - click: Fires when button is clicked (blocked when disabled/loading)
 *
 * KHÁI NIỆM ÁP DỤNG:
 * --------------------
 * 1. <slot> — Cho phép truyền content từ bên ngoài vào Shadow DOM
 * 2. :host selector — Style cho chính custom element
 * 3. :host([attribute]) — Style theo attribute
 * 4. CSS Custom Properties — Theming xuyên Shadow DOM
 * 5. Reflected attributes — Đồng bộ property ↔ attribute
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaButton extends NovaBaseComponent {
  static get observedAttributes() {
    return ['variant', 'size', 'disabled', 'loading', 'block', 'icon-left', 'icon-right'];
  }

  get variant() { return this.getAttribute('variant') || 'primary'; }
  get size() { return this.getAttribute('size') || 'md'; }
  get isDisabled() { return this.hasAttribute('disabled'); }
  get isLoading() { return this.hasAttribute('loading'); }
  get isBlock() { return this.hasAttribute('block'); }

  styles() {
    return `
      /**
       * :host — selector đặc biệt trong Shadow DOM
       * Nó target chính element <nova-button> từ bên trong Shadow DOM.
       * Tương đương với việc style cho "container" của component.
       */
      :host {
        display: inline-flex;
        vertical-align: middle;
      }

      :host([block]) {
        display: flex;
        width: 100%;
      }

      :host([disabled]) {
        pointer-events: none;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--nova-spacing-sm);
        border: 2px solid transparent;
        border-radius: var(--nova-radius-md);
        font-family: var(--nova-font-family);
        font-weight: var(--nova-font-weight-semibold);
        line-height: var(--nova-line-height-tight);
        cursor: pointer;
        transition: all var(--nova-transition-fast);
        position: relative;
        overflow: hidden;
        white-space: nowrap;
        user-select: none;
        width: 100%;
        outline: none;
        text-decoration: none;
      }

      /* --- SIZE VARIANTS --- */
      .btn--sm {
        padding: var(--nova-spacing-xs) var(--nova-spacing-md);
        font-size: var(--nova-font-size-sm);
        border-radius: var(--nova-radius-sm);
      }
      .btn--md {
        padding: var(--nova-spacing-sm) var(--nova-spacing-lg);
        font-size: var(--nova-font-size-md);
      }
      .btn--lg {
        padding: var(--nova-spacing-md) var(--nova-spacing-xl);
        font-size: var(--nova-font-size-lg);
      }

      /* --- COLOR VARIANTS --- */
      .btn--primary {
        background: var(--nova-color-primary);
        color: var(--nova-color-primary-contrast);
      }
      .btn--primary:hover { background: var(--nova-color-primary-dark); }
      .btn--primary:active { background: var(--nova-color-primary-dark); transform: scale(0.97); }

      .btn--secondary {
        background: var(--nova-color-secondary);
        color: var(--nova-color-secondary-contrast);
      }
      .btn--secondary:hover { background: var(--nova-color-secondary-dark); }
      .btn--secondary:active { transform: scale(0.97); }

      .btn--success {
        background: var(--nova-color-success);
        color: white;
      }
      .btn--success:hover { background: var(--nova-color-success-dark); }

      .btn--danger {
        background: var(--nova-color-danger);
        color: white;
      }
      .btn--danger:hover { background: var(--nova-color-danger-dark); }

      .btn--warning {
        background: var(--nova-color-warning);
        color: #1e293b;
      }
      .btn--warning:hover { background: var(--nova-color-warning-dark); }

      .btn--outline {
        background: transparent;
        border-color: var(--nova-color-primary);
        color: var(--nova-color-primary);
      }
      .btn--outline:hover {
        background: var(--nova-color-primary);
        color: var(--nova-color-primary-contrast);
      }

      .btn--ghost {
        background: transparent;
        color: var(--nova-color-primary);
      }
      .btn--ghost:hover {
        background: var(--nova-color-bg-hover);
      }

      .btn--link {
        background: transparent;
        color: var(--nova-color-primary);
        padding-left: 0;
        padding-right: 0;
        border-radius: 0;
      }
      .btn--link:hover {
        text-decoration: underline;
      }

      /* --- FOCUS VISIBLE ---
       * :focus-visible chỉ hiện outline khi user dùng keyboard,
       * KHÔNG hiện khi click chuột → UX tốt hơn :focus
       */
      .btn:focus-visible {
        outline: 2px solid var(--nova-color-primary);
        outline-offset: 2px;
      }

      /* --- DISABLED STATE --- */
      .btn--disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      /* --- LOADING STATE ---
       * Hiện spinner animation bằng CSS thuần
       */
      .btn--loading {
        color: transparent !important;
        pointer-events: none;
      }

      .spinner {
        display: none;
        position: absolute;
        width: 1.1em;
        height: 1.1em;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: currentColor;
        border-radius: 50%;
        animation: nova-spin 0.6s linear infinite;
      }

      .btn--loading .spinner {
        display: block;
        color: var(--nova-color-primary-contrast);
      }

      .btn--loading.btn--outline .spinner,
      .btn--loading.btn--ghost .spinner {
        color: var(--nova-color-primary);
      }

      /**
       * RIPPLE EFFECT
       * -------------
       * Hiệu ứng gợn sóng khi click (Material Design style).
       * Sử dụng CSS animation + pseudo-element.
       */
      .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.35);
        transform: scale(0);
        animation: nova-ripple 0.6s ease-out;
        pointer-events: none;
      }

      @keyframes nova-ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }

      @keyframes nova-spin {
        to { transform: rotate(360deg); }
      }

      /* Icon slots */
      .btn__icon {
        display: inline-flex;
        align-items: center;
        font-size: 1.1em;
      }
    `;
  }

  render() {
    const variant = this.variant;
    const size = this.size;
    const disabled = this.isDisabled;
    const loading = this.isLoading;
    const iconLeft = this.getAttribute('icon-left');
    const iconRight = this.getAttribute('icon-right');

    const classes = [
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      disabled ? 'btn--disabled' : '',
      loading ? 'btn--loading' : '',
    ].filter(Boolean).join(' ');

    return `
      <button class="${classes}" ${disabled ? 'disabled' : ''} part="button">
        <span class="spinner"></span>
        ${iconLeft ? `<span class="btn__icon">${iconLeft}</span>` : ''}
        <slot></slot>
        ${iconRight ? `<span class="btn__icon">${iconRight}</span>` : ''}
      </button>
    `;
  }

  /**
   * onRendered() — Gọi sau mỗi lần render.
   * Ở đây ta thêm ripple effect khi click.
   */
  onRendered() {
    const btn = this.shadowRoot.querySelector('.btn');
    if (!btn || this.isDisabled || this.isLoading) return;

    btn.addEventListener('click', (e) => {
      const ripple = document.createElement('span');
      ripple.classList.add('ripple');
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }
}

/**
 * ĐĂNG KÝ CUSTOM ELEMENT
 * -----------------------
 * customElements.define('tag-name', Class) đăng ký một custom element.
 *
 * QUY TẮC BẮT BUỘC:
 * - Tên tag PHẢI chứa dấu gạch ngang (-): "nova-button" ✓, "button" ✗
 * - Điều này giúp trình duyệt phân biệt custom elements với built-in HTML tags
 * - Mỗi tên tag chỉ được đăng ký MỘT LẦN
 */
customElements.define('nova-button', NovaButton);

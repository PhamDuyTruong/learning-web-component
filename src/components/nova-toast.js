/**
 * ====================================================================
 * NovaToast — Component thông báo (Toast/Notification)
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * Không dùng trực tiếp trong HTML. Gọi qua API tĩnh (static method):
 *
 * NovaToast.show('Operation successful!', { type: 'success' });
 * NovaToast.show('Something went wrong', { type: 'danger', duration: 5000 });
 * NovaToast.show('New update available', {
 *   type: 'info',
 *   position: 'top-right',
 *   closable: true,
 * });
 *
 * KHÁI NIỆM MỚI:
 * ----------------
 * 1. Singleton Pattern — chỉ có 1 toast container trên page
 * 2. Imperative API — Tạo component bằng JS thay vì khai báo trong HTML
 * 3. Dynamic element creation — document.createElement() cho custom elements
 * 4. Auto-remove — component tự huỷ sau một khoảng thời gian
 *
 * SO SÁNH 2 CÁCH SỬ DỤNG WEB COMPONENTS:
 * ----------------------------------------
 * 1. Declarative (khai báo): <nova-button>Click</nova-button>
 *    → Phù hợp cho UI tĩnh, layout
 *
 * 2. Imperative (mệnh lệnh): NovaToast.show('Hello')
 *    → Phù hợp cho UI động, tạo/xoá runtime
 */

import { NovaBaseComponent } from '../core/base-component.js';

class NovaToastContainer extends NovaBaseComponent {
  styles() {
    return `
      :host {
        position: fixed;
        z-index: var(--nova-z-toast);
        pointer-events: none;
        font-family: var(--nova-font-family);
      }

      /* Position variants */
      :host([position="top-right"]) { top: var(--nova-spacing-lg); right: var(--nova-spacing-lg); }
      :host([position="top-left"]) { top: var(--nova-spacing-lg); left: var(--nova-spacing-lg); }
      :host([position="top-center"]) { top: var(--nova-spacing-lg); left: 50%; transform: translateX(-50%); }
      :host([position="bottom-right"]) { bottom: var(--nova-spacing-lg); right: var(--nova-spacing-lg); }
      :host([position="bottom-left"]) { bottom: var(--nova-spacing-lg); left: var(--nova-spacing-lg); }
      :host([position="bottom-center"]) { bottom: var(--nova-spacing-lg); left: 50%; transform: translateX(-50%); }

      .container {
        display: flex;
        flex-direction: column;
        gap: var(--nova-spacing-sm);
        max-width: 380px;
        width: max-content;
      }
    `;
  }

  render() {
    return `<div class="container"><slot></slot></div>`;
  }
}

customElements.define('nova-toast-container', NovaToastContainer);

class NovaToastItem extends NovaBaseComponent {
  static get observedAttributes() {
    return ['type', 'closable'];
  }

  get type() { return this.getAttribute('type') || 'info'; }

  styles() {
    return `
      :host {
        display: block;
        pointer-events: auto;
        animation: toast-in 0.35s ease-out;
      }

      :host(.removing) {
        animation: toast-out 0.3s ease-in forwards;
      }

      .toast {
        display: flex;
        align-items: flex-start;
        gap: var(--nova-spacing-sm);
        padding: var(--nova-spacing-md) var(--nova-spacing-lg);
        border-radius: var(--nova-radius-lg);
        box-shadow: var(--nova-shadow-lg);
        background: var(--nova-color-bg-primary);
        border-left: 4px solid;
        min-width: 280px;
        max-width: 380px;
        color: var(--nova-color-text-primary);
        font-size: var(--nova-font-size-sm);
        line-height: var(--nova-line-height-normal);
      }

      .toast--success { border-left-color: var(--nova-color-success); }
      .toast--danger { border-left-color: var(--nova-color-danger); }
      .toast--warning { border-left-color: var(--nova-color-warning); }
      .toast--info { border-left-color: var(--nova-color-primary); }

      .toast__icon {
        font-size: 1.25em;
        flex-shrink: 0;
        margin-top: 1px;
      }

      .toast__content {
        flex: 1;
      }

      .toast__title {
        font-weight: var(--nova-font-weight-semibold);
        margin-bottom: 2px;
      }

      .toast__close {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: none;
        background: transparent;
        border-radius: var(--nova-radius-sm);
        cursor: pointer;
        color: var(--nova-color-text-secondary);
        font-size: 0.85rem;
        flex-shrink: 0;
        transition: all var(--nova-transition-fast);
      }

      .toast__close:hover {
        background: var(--nova-color-bg-tertiary);
        color: var(--nova-color-text-primary);
      }

      /* Progress bar */
      .toast__progress {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 3px;
        border-radius: 0 0 0 var(--nova-radius-lg);
        transition: width linear;
      }

      .toast--success .toast__progress { background: var(--nova-color-success); }
      .toast--danger .toast__progress { background: var(--nova-color-danger); }
      .toast--warning .toast__progress { background: var(--nova-color-warning); }
      .toast--info .toast__progress { background: var(--nova-color-primary); }

      .toast-wrapper {
        position: relative;
        overflow: hidden;
        border-radius: var(--nova-radius-lg);
      }

      @keyframes toast-in {
        from {
          opacity: 0;
          transform: translateX(100%) scale(0.8);
        }
        to {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
      }

      @keyframes toast-out {
        from {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
        to {
          opacity: 0;
          transform: translateX(100%) scale(0.8);
        }
      }
    `;
  }

  render() {
    const type = this.type;
    const closable = this.hasAttribute('closable');
    const title = this.getAttribute('title');
    const message = this.getAttribute('message') || '';

    const icons = {
      success: '✓',
      danger: '✕',
      warning: '⚠',
      info: 'ℹ',
    };

    return `
      <div class="toast-wrapper">
        <div class="toast toast--${type}">
          <span class="toast__icon">${icons[type] || icons.info}</span>
          <div class="toast__content">
            ${title ? `<div class="toast__title">${title}</div>` : ''}
            <div>${message}</div>
          </div>
          ${closable ? `<button class="toast__close" id="closeBtn">✕</button>` : ''}
        </div>
        <div class="toast__progress" id="progress"></div>
      </div>
    `;
  }

  onRendered() {
    const closeBtn = this.shadowRoot.getElementById('closeBtn');
    closeBtn?.addEventListener('click', () => this.dismiss());
  }

  startTimer(duration) {
    const progress = this.shadowRoot.getElementById('progress');
    if (progress) {
      progress.style.width = '100%';
      progress.style.transitionDuration = `${duration}ms`;
      requestAnimationFrame(() => {
        progress.style.width = '0%';
      });
    }

    this._timer = setTimeout(() => this.dismiss(), duration);
  }

  dismiss() {
    clearTimeout(this._timer);
    this.classList.add('removing');
    this.addEventListener('animationend', () => this.remove());
  }
}

customElements.define('nova-toast-item', NovaToastItem);

/**
 * NovaToast — Static API
 * ----------------------
 * Cung cấp interface đơn giản: NovaToast.show(message, options)
 *
 * Pattern: Singleton container + Dynamic item creation
 */
export class NovaToast {
  static _containers = {};

  static _getContainer(position) {
    if (!this._containers[position]) {
      const container = document.createElement('nova-toast-container');
      container.setAttribute('position', position);
      document.body.appendChild(container);
      this._containers[position] = container;
    }
    return this._containers[position];
  }

  /**
   * Hiện toast notification
   * @param {string} message - Nội dung thông báo
   * @param {Object} options - Tuỳ chọn
   * @param {'success'|'danger'|'warning'|'info'} options.type - Loại toast
   * @param {string} options.title - Tiêu đề (tuỳ chọn)
   * @param {number} options.duration - Thời gian hiển thị (ms), default 4000
   * @param {string} options.position - Vị trí, default 'top-right'
   * @param {boolean} options.closable - Hiện nút đóng, default true
   */
  static show(message, options = {}) {
    const {
      type = 'info',
      title = '',
      duration = 4000,
      position = 'top-right',
      closable = true,
    } = options;

    const container = this._getContainer(position);

    const toast = document.createElement('nova-toast-item');
    toast.setAttribute('type', type);
    toast.setAttribute('message', message);
    if (title) toast.setAttribute('title', title);
    if (closable) toast.setAttribute('closable', '');

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.startTimer(duration);
    });

    return toast;
  }

  static success(message, options = {}) {
    return this.show(message, { ...options, type: 'success' });
  }

  static danger(message, options = {}) {
    return this.show(message, { ...options, type: 'danger' });
  }

  static warning(message, options = {}) {
    return this.show(message, { ...options, type: 'warning' });
  }

  static info(message, options = {}) {
    return this.show(message, { ...options, type: 'info' });
  }
}

window.NovaToast = NovaToast;

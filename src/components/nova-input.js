/**
 * ====================================================================
 * NovaInput — Component ô nhập liệu
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-input label="Email" placeholder="Enter your email"></nova-input>
 * <nova-input label="Password" type="password" required></nova-input>
 * <nova-input label="Name" helper="Your full name" variant="filled"></nova-input>
 * <nova-input label="Search" prefix-icon="🔍" clearable></nova-input>
 *
 * ATTRIBUTES:
 * - label, placeholder, type, value, name
 * - variant: "outlined" | "filled"
 * - size: "sm" | "md" | "lg"
 * - disabled, readonly, required
 * - error: error message text
 * - helper: helper text
 * - prefix-icon, suffix-icon
 * - clearable: show clear button
 *
 * EVENTS:
 * - nova-input: Fires on every keystroke (giống 'input' event)
 * - nova-change: Fires on blur (giống 'change' event)
 * - nova-clear: Fires when clear button is clicked
 *
 * KHÁI NIỆM MỚI:
 * ----------------
 * 1. Two-way data binding thủ công (Web Components không có built-in)
 * 2. Delegating focus — giúp :focus-within hoạt động
 * 3. Form association — tích hợp với native <form>
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaInput extends NovaBaseComponent {
  static get observedAttributes() {
    return ['label', 'placeholder', 'type', 'value', 'variant', 'size',
            'disabled', 'readonly', 'required', 'error', 'helper',
            'prefix-icon', 'suffix-icon', 'clearable', 'name'];
  }

  get variant() { return this.getAttribute('variant') || 'outlined'; }
  get size() { return this.getAttribute('size') || 'md'; }
  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(val) {
    this._value = val;
    const input = this.shadowRoot?.querySelector('input');
    if (input && input.value !== val) input.value = val;
  }

  constructor() {
    super();
    this._value = '';
  }

  styles() {
    return `
      :host {
        display: block;
        font-family: var(--nova-font-family);
      }

      .input-wrapper {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: var(--nova-spacing-xs);
      }

      /* --- LABEL ---
       * Label nằm trên input, animated khi focus (floating label)
       */
      .input__label {
        font-size: var(--nova-font-size-sm);
        font-weight: var(--nova-font-weight-medium);
        color: var(--nova-color-text-primary);
        margin-bottom: 2px;
        transition: color var(--nova-transition-fast);
      }

      .input__label--required::after {
        content: ' *';
        color: var(--nova-color-danger);
      }

      /* --- INPUT CONTAINER --- */
      .input__container {
        display: flex;
        align-items: center;
        border-radius: var(--nova-radius-md);
        transition: all var(--nova-transition-fast);
        position: relative;
        overflow: hidden;
      }

      /* Outlined variant */
      .input__container--outlined {
        border: 1.5px solid var(--nova-color-border);
        background: var(--nova-color-bg-primary);
      }
      .input__container--outlined:hover {
        border-color: var(--nova-color-text-secondary);
      }
      .input__container--outlined.focused {
        border-color: var(--nova-color-primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
      }

      /* Filled variant */
      .input__container--filled {
        border: 1.5px solid transparent;
        border-bottom-color: var(--nova-color-border);
        background: var(--nova-color-bg-tertiary);
        border-radius: var(--nova-radius-md) var(--nova-radius-md) 0 0;
      }
      .input__container--filled:hover {
        background: var(--nova-color-bg-secondary);
      }
      .input__container--filled.focused {
        border-bottom-color: var(--nova-color-primary);
        background: var(--nova-color-bg-secondary);
      }

      /* Error state */
      .input__container--error {
        border-color: var(--nova-color-danger) !important;
      }
      .input__container--error.focused {
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15) !important;
      }

      /* --- NATIVE INPUT ---
       * Reset toàn bộ native styles, kế thừa từ custom properties
       */
      .input__field {
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        font-family: inherit;
        color: var(--nova-color-text-primary);
        width: 100%;
      }

      .input__field::placeholder {
        color: var(--nova-color-text-disabled);
      }

      .input__field:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      /* Size variants */
      .input__field--sm {
        padding: var(--nova-spacing-xs) var(--nova-spacing-sm);
        font-size: var(--nova-font-size-sm);
      }
      .input__field--md {
        padding: var(--nova-spacing-sm) var(--nova-spacing-md);
        font-size: var(--nova-font-size-md);
      }
      .input__field--lg {
        padding: var(--nova-spacing-md) var(--nova-spacing-lg);
        font-size: var(--nova-font-size-lg);
      }

      /* --- ICONS & ADDONS --- */
      .input__icon {
        display: flex;
        align-items: center;
        padding: 0 var(--nova-spacing-sm);
        color: var(--nova-color-text-secondary);
        font-size: 1.1em;
        flex-shrink: 0;
      }

      .input__clear {
        display: flex;
        align-items: center;
        padding: 0 var(--nova-spacing-sm);
        cursor: pointer;
        color: var(--nova-color-text-disabled);
        border: none;
        background: none;
        font-size: 1em;
        transition: color var(--nova-transition-fast);
      }
      .input__clear:hover {
        color: var(--nova-color-text-primary);
      }

      /* --- HELPER & ERROR TEXT --- */
      .input__helper, .input__error {
        font-size: var(--nova-font-size-xs);
        margin-top: 2px;
        padding-left: 2px;
      }
      .input__helper {
        color: var(--nova-color-text-secondary);
      }
      .input__error {
        color: var(--nova-color-danger);
      }

      /* Character count */
      .input__meta {
        display: flex;
        justify-content: space-between;
      }

      :host([disabled]) {
        opacity: 0.6;
        pointer-events: none;
      }
    `;
  }

  render() {
    const label = this.getAttribute('label');
    const placeholder = this.getAttribute('placeholder') || '';
    const type = this.getAttribute('type') || 'text';
    const disabled = this.hasAttribute('disabled');
    const readonly = this.hasAttribute('readonly');
    const required = this.hasAttribute('required');
    const error = this.getAttribute('error');
    const helper = this.getAttribute('helper');
    const prefixIcon = this.getAttribute('prefix-icon');
    const suffixIcon = this.getAttribute('suffix-icon');
    const clearable = this.hasAttribute('clearable');
    const name = this.getAttribute('name') || '';

    const containerClass = [
      'input__container',
      `input__container--${this.variant}`,
      error ? 'input__container--error' : '',
    ].filter(Boolean).join(' ');

    return `
      <div class="input-wrapper">
        ${label ? `
          <label class="input__label ${required ? 'input__label--required' : ''}">
            ${label}
          </label>
        ` : ''}

        <div class="${containerClass}" id="container">
          ${prefixIcon ? `<span class="input__icon">${prefixIcon}</span>` : ''}

          <input
            class="input__field input__field--${this.size}"
            type="${type}"
            placeholder="${placeholder}"
            value="${this.value}"
            name="${name}"
            ${disabled ? 'disabled' : ''}
            ${readonly ? 'readonly' : ''}
            ${required ? 'required' : ''}
          />

          ${clearable && this.value ? `
            <button class="input__clear" id="clearBtn" aria-label="Clear">✕</button>
          ` : ''}

          ${suffixIcon ? `<span class="input__icon">${suffixIcon}</span>` : ''}
        </div>

        <div class="input__meta">
          ${error ? `<span class="input__error">${error}</span>` : ''}
          ${!error && helper ? `<span class="input__helper">${helper}</span>` : ''}
        </div>
      </div>
    `;
  }

  /**
   * EVENT BINDING
   * -------------
   * Sau mỗi lần render, ta cần gắn lại event listeners
   * vì innerHTML thay thế toàn bộ DOM cũ.
   *
   * Đây là nhược điểm của cách render bằng innerHTML.
   * Các framework (Lit, Stencil) giải quyết bằng virtual DOM / template diffing.
   */
  onRendered() {
    const input = this.shadowRoot.querySelector('input');
    const container = this.shadowRoot.getElementById('container');
    const clearBtn = this.shadowRoot.getElementById('clearBtn');

    if (!input) return;

    input.addEventListener('input', (e) => {
      this._value = e.target.value;
      this.emit('nova-input', { value: this._value });
    });

    input.addEventListener('change', () => {
      this.emit('nova-change', { value: this._value });
    });

    input.addEventListener('focus', () => container?.classList.add('focused'));
    input.addEventListener('blur', () => container?.classList.remove('focused'));

    clearBtn?.addEventListener('click', () => {
      this._value = '';
      input.value = '';
      input.focus();
      this.emit('nova-clear');
      this.emit('nova-input', { value: '' });
    });
  }
}

customElements.define('nova-input', NovaInput);

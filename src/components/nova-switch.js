/**
 * ====================================================================
 * NovaSwitch — Component công tắc bật/tắt
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-switch></nova-switch>
 * <nova-switch checked label="Dark mode"></nova-switch>
 * <nova-switch size="lg" variant="success"></nova-switch>
 * <nova-switch disabled></nova-switch>
 *
 * ATTRIBUTES:
 * - checked: boolean
 * - disabled: boolean
 * - label: text label bên cạnh
 * - size: "sm" | "md" | "lg"
 * - variant: "primary" | "success" | "danger"
 *
 * EVENTS:
 * - nova-change: { checked: boolean }
 *
 * KHÁI NIỆM:
 * -----------
 * 1. Boolean attributes — checked/disabled chỉ cần tồn tại, không cần giá trị
 * 2. ARIA attributes — accessibility cho custom controls
 * 3. Keyboard interaction — Space/Enter để toggle
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaSwitch extends NovaBaseComponent {
  static get observedAttributes() {
    return ['checked', 'disabled', 'label', 'size', 'variant'];
  }

  get checked() { return this.hasAttribute('checked'); }
  set checked(val) {
    if (val) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  get size() { return this.getAttribute('size') || 'md'; }
  get variant() { return this.getAttribute('variant') || 'primary'; }

  toggle() {
    if (this.hasAttribute('disabled')) return;
    this.checked = !this.checked;
    this.emit('nova-change', { checked: this.checked });
  }

  styles() {
    return `
      :host {
        display: inline-flex;
        align-items: center;
        font-family: var(--nova-font-family);
      }

      :host([disabled]) {
        opacity: 0.5;
        pointer-events: none;
      }

      .switch-wrapper {
        display: inline-flex;
        align-items: center;
        gap: var(--nova-spacing-sm);
        cursor: pointer;
      }

      .switch {
        position: relative;
        border-radius: var(--nova-radius-full);
        background: var(--nova-color-border);
        transition: background var(--nova-transition-fast);
        flex-shrink: 0;
      }

      .switch--sm { width: 32px; height: 18px; }
      .switch--md { width: 44px; height: 24px; }
      .switch--lg { width: 56px; height: 30px; }

      .switch__thumb {
        position: absolute;
        background: white;
        border-radius: 50%;
        transition: transform var(--nova-transition-fast), box-shadow var(--nova-transition-fast);
        box-shadow: var(--nova-shadow-xs);
        top: 2px;
        left: 2px;
      }

      .switch--sm .switch__thumb { width: 14px; height: 14px; }
      .switch--md .switch__thumb { width: 20px; height: 20px; }
      .switch--lg .switch__thumb { width: 26px; height: 26px; }

      /* Checked state */
      :host([checked]) .switch--primary { background: var(--nova-color-primary); }
      :host([checked]) .switch--success { background: var(--nova-color-success); }
      :host([checked]) .switch--danger { background: var(--nova-color-danger); }

      :host([checked]) .switch--sm .switch__thumb { transform: translateX(14px); }
      :host([checked]) .switch--md .switch__thumb { transform: translateX(20px); }
      :host([checked]) .switch--lg .switch__thumb { transform: translateX(26px); }

      /* Hover */
      .switch-wrapper:hover .switch__thumb {
        box-shadow: var(--nova-shadow-sm);
      }

      /* Focus */
      .switch-wrapper:focus-visible .switch {
        outline: 2px solid var(--nova-color-primary);
        outline-offset: 2px;
      }

      .switch__label {
        font-size: var(--nova-font-size-sm);
        color: var(--nova-color-text-primary);
        user-select: none;
      }
    `;
  }

  render() {
    const label = this.getAttribute('label');

    return `
      <div class="switch-wrapper"
           role="switch"
           tabindex="0"
           aria-checked="${this.checked}"
           id="wrapper">
        <div class="switch switch--${this.size} switch--${this.variant}" part="switch">
          <div class="switch__thumb"></div>
        </div>
        ${label ? `<span class="switch__label">${label}</span>` : ''}
      </div>
    `;
  }

  onRendered() {
    const wrapper = this.shadowRoot.getElementById('wrapper');
    if (!wrapper) return;

    wrapper.addEventListener('click', () => this.toggle());
    wrapper.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.toggle();
      }
    });
  }
}

customElements.define('nova-switch', NovaSwitch);

/**
 * ====================================================================
 * NovaTab — Component tab điều hướng
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-tabs active="0">
 *   <nova-tab label="Tab 1" icon="📄">
 *     <p>Content for tab 1</p>
 *   </nova-tab>
 *   <nova-tab label="Tab 2" icon="⚙️">
 *     <p>Content for tab 2</p>
 *   </nova-tab>
 *   <nova-tab label="Tab 3" disabled>
 *     <p>Content for tab 3 (disabled)</p>
 *   </nova-tab>
 * </nova-tabs>
 *
 * ATTRIBUTES (nova-tabs):
 * - active: index của tab đang active (default "0")
 * - variant: "underline" | "pills" | "enclosed"
 *
 * ATTRIBUTES (nova-tab):
 * - label: text hiển thị trên tab header
 * - icon: icon trước label
 * - disabled: boolean
 *
 * EVENTS:
 * - nova-tab-change: { index, label } khi đổi tab
 *
 * KHÁI NIỆM MỚI:
 * ----------------
 * 1. Parent-Child communication — Hai custom elements giao tiếp
 * 2. slotchange event — Lắng nghe khi slotted content thay đổi
 * 3. Compound components — Nhiều elements phối hợp thành 1 feature
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaTab extends NovaBaseComponent {
  static get observedAttributes() {
    return ['label', 'icon', 'disabled'];
  }

  styles() {
    return `
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .tab-panel {
        padding: var(--nova-spacing-lg) 0;
        color: var(--nova-color-text-primary);
        animation: fadeIn 0.25s ease;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
  }

  render() {
    return `
      <div class="tab-panel" role="tabpanel">
        <slot></slot>
      </div>
    `;
  }
}

customElements.define('nova-tab', NovaTab);

export class NovaTabs extends NovaBaseComponent {
  static get observedAttributes() {
    return ['active', 'variant'];
  }

  get activeIndex() { return parseInt(this.getAttribute('active') || '0', 10); }
  set activeIndex(val) { this.setAttribute('active', String(val)); }
  get variant() { return this.getAttribute('variant') || 'underline'; }

  styles() {
    return `
      :host {
        display: block;
        font-family: var(--nova-font-family);
      }

      .tabs__header {
        display: flex;
        gap: var(--nova-spacing-xs);
        position: relative;
      }

      /* --- UNDERLINE VARIANT --- */
      .tabs__header--underline {
        border-bottom: 2px solid var(--nova-color-border);
      }

      .tabs__header--underline .tab-btn {
        padding: var(--nova-spacing-sm) var(--nova-spacing-lg);
        border: none;
        background: transparent;
        cursor: pointer;
        font-family: inherit;
        font-size: var(--nova-font-size-md);
        font-weight: var(--nova-font-weight-medium);
        color: var(--nova-color-text-secondary);
        border-bottom: 2px solid transparent;
        margin-bottom: -2px;
        transition: all var(--nova-transition-fast);
        display: flex;
        align-items: center;
        gap: var(--nova-spacing-xs);
      }

      .tabs__header--underline .tab-btn:hover:not(.tab-btn--disabled) {
        color: var(--nova-color-primary);
      }

      .tabs__header--underline .tab-btn--active {
        color: var(--nova-color-primary);
        border-bottom-color: var(--nova-color-primary);
      }

      /* --- PILLS VARIANT --- */
      .tabs__header--pills {
        background: var(--nova-color-bg-tertiary);
        border-radius: var(--nova-radius-lg);
        padding: var(--nova-spacing-xs);
      }

      .tabs__header--pills .tab-btn {
        padding: var(--nova-spacing-sm) var(--nova-spacing-lg);
        border: none;
        background: transparent;
        cursor: pointer;
        font-family: inherit;
        font-size: var(--nova-font-size-sm);
        font-weight: var(--nova-font-weight-medium);
        color: var(--nova-color-text-secondary);
        border-radius: var(--nova-radius-md);
        transition: all var(--nova-transition-fast);
        display: flex;
        align-items: center;
        gap: var(--nova-spacing-xs);
      }

      .tabs__header--pills .tab-btn:hover:not(.tab-btn--disabled) {
        color: var(--nova-color-text-primary);
      }

      .tabs__header--pills .tab-btn--active {
        background: var(--nova-color-bg-primary);
        color: var(--nova-color-primary);
        box-shadow: var(--nova-shadow-sm);
      }

      /* --- ENCLOSED VARIANT --- */
      .tabs__header--enclosed {
        border-bottom: 1.5px solid var(--nova-color-border);
      }

      .tabs__header--enclosed .tab-btn {
        padding: var(--nova-spacing-sm) var(--nova-spacing-lg);
        border: 1.5px solid transparent;
        border-bottom: none;
        background: transparent;
        cursor: pointer;
        font-family: inherit;
        font-size: var(--nova-font-size-md);
        font-weight: var(--nova-font-weight-medium);
        color: var(--nova-color-text-secondary);
        border-radius: var(--nova-radius-md) var(--nova-radius-md) 0 0;
        margin-bottom: -1.5px;
        transition: all var(--nova-transition-fast);
        display: flex;
        align-items: center;
        gap: var(--nova-spacing-xs);
      }

      .tabs__header--enclosed .tab-btn--active {
        border-color: var(--nova-color-border);
        background: var(--nova-color-bg-primary);
        color: var(--nova-color-primary);
      }

      /* --- DISABLED --- */
      .tab-btn--disabled {
        opacity: 0.4;
        cursor: not-allowed !important;
      }

      .tab-btn:focus-visible {
        outline: 2px solid var(--nova-color-primary);
        outline-offset: -2px;
        border-radius: var(--nova-radius-sm);
      }

      .tab-btn__icon {
        font-size: 1.1em;
      }

      .tabs__content {
        /* Content panels go here */
      }
    `;
  }

  render() {
    /**
     * COMPOUND COMPONENTS — đọc thông tin từ child elements
     * -----------------------------------------------------
     * Nova-tabs cần biết về các nova-tab con:
     * - Label để hiện trên tab header
     * - Icon
     * - Disabled state
     *
     * Ta dùng this.querySelectorAll('nova-tab') để query LIGHT DOM children.
     * (Không phải shadowRoot vì nova-tab nằm trong Light DOM)
     */
    const tabs = Array.from(this.querySelectorAll('nova-tab'));
    const activeIdx = this.activeIndex;
    const variant = this.variant;

    const headerButtons = tabs.map((tab, i) => {
      const label = tab.getAttribute('label') || `Tab ${i + 1}`;
      const icon = tab.getAttribute('icon');
      const disabled = tab.hasAttribute('disabled');
      const isActive = i === activeIdx;
      const classes = [
        'tab-btn',
        isActive ? 'tab-btn--active' : '',
        disabled ? 'tab-btn--disabled' : '',
      ].filter(Boolean).join(' ');

      return `
        <button class="${classes}"
                role="tab"
                aria-selected="${isActive}"
                data-index="${i}"
                ${disabled ? 'disabled' : ''}>
          ${icon ? `<span class="tab-btn__icon">${icon}</span>` : ''}
          ${label}
        </button>
      `;
    }).join('');

    return `
      <div class="tabs__header tabs__header--${variant}" role="tablist">
        ${headerButtons}
      </div>
      <div class="tabs__content">
        <slot></slot>
      </div>
    `;
  }

  onRendered() {
    this._updateVisibleTab();

    const buttons = this.shadowRoot.querySelectorAll('.tab-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index, 10);
        if (index !== this.activeIndex) {
          this.activeIndex = index;
          this.emit('nova-tab-change', {
            index,
            label: btn.textContent.trim(),
          });
        }
      });
    });
  }

  _updateVisibleTab() {
    const tabs = Array.from(this.querySelectorAll('nova-tab'));
    tabs.forEach((tab, i) => {
      if (i === this.activeIndex) {
        tab.removeAttribute('hidden');
      } else {
        tab.setAttribute('hidden', '');
      }
    });
  }
}

customElements.define('nova-tabs', NovaTabs);

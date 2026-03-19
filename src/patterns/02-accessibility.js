/**
 * ████████████████████████████████████████████████████████████████████████
 * PATTERN #2: ACCESSIBILITY (A11Y) — Làm Web Components cho MỌI NGƯỜI
 * ████████████████████████████████████████████████████████████████████████
 *
 * ═══════════════════════════════════════════════════════════════════════
 * TẠI SAO ACCESSIBILITY QUAN TRỌNG VỚI WEB COMPONENTS?
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Native HTML elements (<button>, <input>, <select>...) đã CÓ SẴN:
 * - Keyboard support (Tab, Enter, Space, Arrow keys)
 * - Screen reader announcements
 * - Focus management
 * - Form validation
 *
 * Custom Elements bắt đầu là <div> — KHÔNG CÓ GÌ HẾT!
 * Bạn PHẢI tự implement TẤT CẢ accessibility features.
 *
 * ═══════════════════════════════════════════════════════════════════════
 * NGUYÊN TẮC SỐ 1: DÙNG NATIVE ELEMENT KHI CÓ THỂ
 * ═══════════════════════════════════════════════════════════════════════
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │  BAD:                                                                │
 * │  <div class="btn" onclick="...">Click</div>                        │
 * │  → Không focusable, không keyboard, không screen reader             │
 * │                                                                      │
 * │  STILL BAD (nhiều work):                                            │
 * │  <div role="button" tabindex="0"                                    │
 * │       onkeydown="if(e.key==='Enter')..."                            │
 * │       aria-pressed="false">Click</div>                              │
 * │                                                                      │
 * │  GOOD:                                                               │
 * │  <button>Click</button>                                             │
 * │  → Tất cả a11y FREE! Focus, keyboard, screen reader                │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * Trong Shadow DOM, hãy WRAP native elements khi có thể:
 *   Shadow DOM: <button class="styled-btn"><slot></slot></button>
 *   → Được HẦU HẾT a11y miễn phí từ native <button>
 */


// ═══════════════════════════════════════════════════════════════════════
// CASE STUDY 1: ACCESSIBLE DROPDOWN MENU
// ═══════════════════════════════════════════════════════════════════════

/**
 * Dropdown menu theo WAI-ARIA Menu Button Pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
 *
 * KEYBOARD REQUIREMENTS:
 * ┌──────────────────┬──────────────────────────────────────────────┐
 * │ Key              │ Action                                       │
 * ├──────────────────┼──────────────────────────────────────────────┤
 * │ Enter / Space    │ Mở menu, activate focused item               │
 * │ Escape           │ Đóng menu, trả focus về trigger button        │
 * │ Arrow Down       │ Di chuyển focus xuống item tiếp theo          │
 * │ Arrow Up         │ Di chuyển focus lên item trước đó             │
 * │ Home             │ Focus item đầu tiên                          │
 * │ End              │ Focus item cuối cùng                         │
 * │ Tab              │ Đóng menu (focus ra ngoài)                   │
 * └──────────────────┴──────────────────────────────────────────────┘
 *
 * ARIA REQUIREMENTS:
 * - Trigger: role="button", aria-haspopup="true", aria-expanded="true/false"
 * - Menu: role="menu"
 * - Items: role="menuitem", tabindex="-1"
 * - Active descendant tracking
 */

class NovaDropdown extends HTMLElement {
  #isOpen = false;
  #focusedIndex = -1;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();
    this._bindEvents();
  }

  get items() {
    return Array.from(this.querySelectorAll('[role="menuitem"], nova-dropdown-item'));
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
          position: relative;
          font-family: 'Inter', sans-serif;
        }

        .trigger {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: white;
          border: 1.5px solid #e2e8f0;
          border-radius: 8px;
          cursor: pointer;
          font-family: inherit;
          font-size: 0.9rem;
          color: #1e293b;
          transition: all 0.15s;
        }

        .trigger:hover { border-color: #6366f1; }

        /* FOCUS-VISIBLE: chỉ hiện outline khi dùng keyboard */
        .trigger:focus-visible {
          outline: 2px solid #6366f1;
          outline-offset: 2px;
        }

        .trigger__arrow {
          transition: transform 0.2s;
          font-size: 0.7em;
        }

        :host([open]) .trigger__arrow { transform: rotate(180deg); }
        :host([open]) .trigger { border-color: #6366f1; }

        .menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          min-width: 100%;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
          padding: 4px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-8px);
          transition: all 0.15s;
          z-index: 100;
        }

        :host([open]) .menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        /* Slotted items styling */
        ::slotted([role="menuitem"]) {
          display: block;
          padding: 0.5rem 0.75rem;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          font-family: inherit;
          font-size: 0.875rem;
          color: #1e293b;
          border-radius: 4px;
          outline: none;
        }

        /* aria-activedescendant alternative: highlight focused item */
        ::slotted([role="menuitem"]:focus) {
          background: #f1f5f9;
          color: #6366f1;
        }

        ::slotted([role="menuitem"][aria-disabled="true"]) {
          opacity: 0.4;
          cursor: not-allowed;
        }
      </style>

      <!--
        ARIA ATTRIBUTES GIẢI THÍCH:
        - aria-haspopup="true": "Nút này mở một popup menu"
        - aria-expanded: "Menu đang mở hay đóng?"
        - aria-controls: "Nút này control element có id=menu"
      -->
      <button class="trigger"
              id="trigger"
              aria-haspopup="true"
              aria-expanded="${this.#isOpen}"
              aria-controls="menu">
        <slot name="trigger">Menu</slot>
        <span class="trigger__arrow">▼</span>
      </button>

      <!--
        role="menu": Screen reader biết đây là menu
        aria-labelledby: Menu được label bởi trigger button
      -->
      <div class="menu"
           id="menu"
           role="menu"
           aria-labelledby="trigger">
        <slot></slot>
      </div>
    `;
  }

  _bindEvents() {
    const trigger = this.shadowRoot.getElementById('trigger');

    // Toggle menu
    trigger.addEventListener('click', () => this._toggle());

    // KEYBOARD NAVIGATION
    trigger.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'ArrowDown':
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (!this.#isOpen) this._open();
          this._focusItem(0);
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (!this.#isOpen) this._open();
          this._focusItem(this.items.length - 1);
          break;
        case 'Escape':
          this._close();
          break;
      }
    });

    /**
     * ROVING TABINDEX PATTERN
     * ───────────────────────
     * Trong menu, chỉ CÓ 1 item focusable (tabindex="0") tại mỗi thời điểm.
     * Các item khác có tabindex="-1" (focusable bằng JS, nhưng Tab sẽ bỏ qua).
     *
     * Arrow keys di chuyển tabindex="0" giữa các items.
     * Tab thoát khỏi menu hoàn toàn.
     *
     * Lý do: Nếu tất cả items đều tabindex="0", user phải Tab
     * qua TỪNG item để ra ngoài menu → UX tệ.
     */
    this.addEventListener('keydown', (e) => {
      if (!this.#isOpen) return;

      const items = this.items.filter(i => i.getAttribute('aria-disabled') !== 'true');

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          this.#focusedIndex = (this.#focusedIndex + 1) % items.length;
          this._focusItem(this.#focusedIndex);
          break;

        case 'ArrowUp':
          e.preventDefault();
          this.#focusedIndex = (this.#focusedIndex - 1 + items.length) % items.length;
          this._focusItem(this.#focusedIndex);
          break;

        case 'Home':
          e.preventDefault();
          this._focusItem(0);
          break;

        case 'End':
          e.preventDefault();
          this._focusItem(items.length - 1);
          break;

        case 'Enter':
        case ' ':
          e.preventDefault();
          if (this.#focusedIndex >= 0) {
            items[this.#focusedIndex]?.click();
            this._close();
          }
          break;

        case 'Escape':
        case 'Tab':
          this._close();
          break;
      }
    });

    // Đóng khi click bên ngoài
    document.addEventListener('click', (e) => {
      if (this.#isOpen && !this.contains(e.target)) {
        this._close();
      }
    });
  }

  _toggle() {
    this.#isOpen ? this._close() : this._open();
  }

  _open() {
    this.#isOpen = true;
    this.setAttribute('open', '');
    this.shadowRoot.getElementById('trigger').setAttribute('aria-expanded', 'true');

    // Set initial tabindex trên items
    this.items.forEach(item => {
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '-1');
    });
  }

  _close() {
    this.#isOpen = false;
    this.removeAttribute('open');
    this.#focusedIndex = -1;
    this.shadowRoot.getElementById('trigger').setAttribute('aria-expanded', 'false');
    this.shadowRoot.getElementById('trigger').focus();
  }

  _focusItem(index) {
    const items = this.items.filter(i => i.getAttribute('aria-disabled') !== 'true');
    if (index < 0 || index >= items.length) return;

    // Roving tabindex: clear tất cả, chỉ set 1
    items.forEach(i => i.setAttribute('tabindex', '-1'));
    items[index].setAttribute('tabindex', '0');
    items[index].focus();
    this.#focusedIndex = index;
  }
}

customElements.define('nova-dropdown', NovaDropdown);


// ═══════════════════════════════════════════════════════════════════════
// CASE STUDY 2: FOCUS TRAP — Giữ focus bên trong Modal
// ═══════════════════════════════════════════════════════════════════════

/**
 * FOCUS TRAP
 * ──────────
 * Khi modal mở, focus PHẢI bị "nhốt" bên trong:
 * - Tab ở item cuối → quay lại item đầu (không thoát ra ngoài)
 * - Shift+Tab ở item đầu → quay lại item cuối
 *
 * Tại sao quan trọng?
 * - Screen reader users: không thấy visual context,
 *   nếu focus thoát modal họ sẽ bị "lạc"
 * - Keyboard users: phải Tab qua TOÀN BỘ page để quay lại modal
 *
 * ┌──── Modal ─────────────────────────────────────┐
 * │                                                 │
 * │  [Close button]  ← Shift+Tab wraps here        │
 * │                                                 │
 * │  Content...                                     │
 * │                                                 │
 * │  [Cancel]  [Confirm]  ← Tab wraps back to top   │
 * │                                                 │
 * └─────────────────────────────────────────────────┘
 */

export class FocusTrap {
  #root;
  #previouslyFocused;

  /**
   * @param {HTMLElement|ShadowRoot} root - Container chứa focus trap
   */
  constructor(root) {
    this.#root = root;
  }

  /**
   * FOCUSABLE ELEMENTS SELECTOR
   * ───────────────────────────
   * Tìm tất cả elements có thể nhận focus bên trong container.
   *
   * Lưu ý: elements trong Shadow DOM CỦA CON CHÁU
   * không thể query trực tiếp — cần đệ quy vào từng shadowRoot.
   */
  get focusableElements() {
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
      'summary',
    ].join(', ');

    const elements = [...this.#root.querySelectorAll(selector)];

    // Lọc bỏ hidden elements
    return elements.filter(el => {
      return el.offsetParent !== null && !el.hasAttribute('hidden');
    });
  }

  get firstFocusable() {
    return this.focusableElements[0];
  }

  get lastFocusable() {
    const elements = this.focusableElements;
    return elements[elements.length - 1];
  }

  /**
   * BẬT focus trap
   * - Lưu element đang focus (để restore khi tắt)
   * - Thêm keydown listener
   * - Focus element đầu tiên trong trap
   */
  activate() {
    this.#previouslyFocused = document.activeElement;

    this._handleKeydown = (e) => {
      if (e.key !== 'Tab') return;

      const focusable = this.focusableElements;
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        // Shift+Tab: nếu đang ở first → wrap về last
        if (document.activeElement === first || this.#root.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab: nếu đang ở last → wrap về first
        if (document.activeElement === last || this.#root.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', this._handleKeydown);

    // Focus first focusable element
    requestAnimationFrame(() => {
      this.firstFocusable?.focus();
    });
  }

  /**
   * TẮT focus trap
   * - Xoá keydown listener
   * - Restore focus về element trước đó
   */
  deactivate() {
    document.removeEventListener('keydown', this._handleKeydown);
    this.#previouslyFocused?.focus();
  }
}


// ═══════════════════════════════════════════════════════════════════════
// CASE STUDY 3: LIVE REGIONS — Thông báo cho Screen Readers
// ═══════════════════════════════════════════════════════════════════════

/**
 * ARIA LIVE REGIONS
 * ─────────────────
 * Khi nội dung thay đổi ĐỘNG (toast, error message, countdown...),
 * screen reader KHÔNG tự động đọc thay đổi.
 *
 * aria-live cho trình đọc màn hình biết: "Hãy đọc khi content thay đổi!"
 *
 * Giá trị:
 * - "polite": Đọc SAU KHI user nghe xong phần đang đọc (phổ biến nhất)
 * - "assertive": NGẮT ngay để đọc (chỉ dùng cho critical alerts)
 * - "off": Không tự đọc (default)
 *
 * Ví dụ: khi Toast xuất hiện:
 *   <div role="status" aria-live="polite">
 *     File saved successfully!  ← Screen reader đọc text này
 *   </div>
 */

export class AriaAnnouncer {
  #container;

  constructor() {
    /**
     * Tạo một "live region" ẩn trên page.
     * Screen reader đọc nhưng user sáng mắt không thấy.
     *
     * TẠI SAO PHẢI ẨN BẰNG sr-only thay vì display:none?
     * → display:none hoàn toàn KHÔNG tồn tại với screen reader
     * → sr-only: visually hidden nhưng VẪN tồn tại trong accessibility tree
     */
    this.#container = document.createElement('div');
    this.#container.setAttribute('role', 'status');
    this.#container.setAttribute('aria-live', 'polite');
    this.#container.setAttribute('aria-atomic', 'true');

    Object.assign(this.#container.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0, 0, 0, 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });

    document.body.appendChild(this.#container);
  }

  /**
   * Announce a message to screen readers
   */
  announce(message, priority = 'polite') {
    this.#container.setAttribute('aria-live', priority);
    // Clear → wait → set: ensures screen reader notices the change
    this.#container.textContent = '';
    requestAnimationFrame(() => {
      this.#container.textContent = message;
    });
  }

  destroy() {
    this.#container.remove();
  }
}

// ═══════════════════════════════════════════════════════════════════════
// CHECKLIST A11Y CHO WEB COMPONENTS
// ═══════════════════════════════════════════════════════════════════════
//
// ┌──────────────────────────────────────────────────────────────────────┐
// │                    ACCESSIBILITY CHECKLIST                          │
// │                                                                      │
// │  □ Dùng native elements trong Shadow DOM khi có thể                  │
// │  □ Set role phù hợp (button, dialog, menu, tab, switch...)          │
// │  □ Thêm aria-label hoặc aria-labelledby cho interactive elements    │
// │  □ Quản lý aria-expanded, aria-selected, aria-checked              │
// │  □ Support keyboard navigation đầy đủ                              │
// │  □ Implement focus trap cho modal/dialog                            │
// │  □ Focus visible cho keyboard users (:focus-visible)                │
// │  □ Color contrast ratio ≥ 4.5:1 cho text                           │
// │  □ Không dùng color alone để truyền thông tin                       │
// │  □ Announce dynamic content changes (aria-live)                     │
// │  □ Support prefers-reduced-motion cho animations                    │
// │  □ Support prefers-color-scheme cho dark mode                       │
// │  □ Đảm bảo touch target ≥ 44x44px trên mobile                     │
// │  □ Test với screen reader (VoiceOver, NVDA, JAWS)                   │
// └──────────────────────────────────────────────────────────────────────┘

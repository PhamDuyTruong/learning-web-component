/**
 * ████████████████████████████████████████████████████████████████████████
 * PATTERN #4: BEST PRACTICES & COMMON MISTAKES
 * ████████████████████████████████████████████████████████████████████████
 *
 * Tổng hợp các quy tắc, conventions, và lỗi thường gặp
 * khi phát triển Web Components ở production.
 */


// ═══════════════════════════════════════════════════════════════════════
// RULE 1: CONSTRUCTOR RULES — Những gì được/không được làm
// ═══════════════════════════════════════════════════════════════════════

/**
 * CONSTRUCTOR DO'S AND DON'TS
 * ───────────────────────────
 *
 * ✓ ĐƯỢC LÀM trong constructor:
 *   - super()
 *   - attachShadow()
 *   - attachInternals()
 *   - Khởi tạo private fields
 *   - Thêm event listeners VÀO SHADOW ROOT hoặc this
 *   - Set default state
 *   - Tạo DOM tĩnh (không phụ thuộc attributes)
 *
 * ✗ KHÔNG ĐƯỢC LÀM trong constructor:
 *   - Đọc attributes (chưa parse xong, có thể undefined!)
 *   - Thêm/xoá children (light DOM)
 *   - fetch() hoặc async operations
 *   - document.querySelector() (element chưa chắc trong DOM)
 *   - Inspect parentNode hoặc siblings
 *
 * TẠI SAO? Vì constructor chạy ở thời điểm CHƯA XÁC ĐỊNH:
 * - Có thể chạy khi document.createElement()
 * - Có thể chạy khi parser gặp tag (attributes chưa parse hết)
 * - Có thể chạy khi browser "upgrade" existing elements
 */

class GoodExample extends HTMLElement {
  #value = 'default'; // ✓ Private field init

  constructor() {
    super();                                    // ✓ Luôn gọi đầu tiên
    this.attachShadow({ mode: 'open' });        // ✓ Attach shadow
    this.shadowRoot.innerHTML = '<slot></slot>'; // ✓ Static template
  }

  connectedCallback() {
    // ✓ Đọc attributes ở đây — element đã được parse xong
    this.#value = this.getAttribute('value') || this.#value;
    this._render();
  }
}
customElements.define('demo-good-example', GoodExample);


// ═══════════════════════════════════════════════════════════════════════
// RULE 2: ATTRIBUTE REFLECTION — Đồng bộ Property ↔ Attribute
// ═══════════════════════════════════════════════════════════════════════

/**
 * KHI NÀO CẦN REFLECT?
 * ─────────────────────
 * "Reflection" = khi set property → attribute cũng thay đổi, và ngược lại.
 *
 * REFLECT khi:
 * ✓ CSS selectors cần dựa vào attribute: :host([disabled]) { ... }
 * ✓ User muốn inspect trong DevTools
 * ✓ Attribute có semantic meaning (disabled, checked, open)
 * ✓ Server-side rendering cần serialize state
 *
 * KHÔNG REFLECT khi:
 * ✗ Giá trị phức tạp (objects, arrays) — attribute chỉ chứa string
 * ✗ Giá trị thay đổi rất nhanh (mouse position, timer)
 * ✗ Private state không cần expose
 *
 * CẨN THẬN INFINITE LOOP:
 * set property → setAttribute → attributeChangedCallback
 * → set property → setAttribute → ... (LOOP!)
 *
 * Giải pháp: check oldValue !== newValue trước khi set.
 */

class DemoReflection extends HTMLElement {
  static get observedAttributes() {
    return ['value', 'disabled', 'open'];
  }

  // ── Boolean attribute pattern ──
  // hasAttribute() cho boolean: <el disabled> → true, không có → false
  get disabled() { return this.hasAttribute('disabled'); }
  set disabled(val) {
    if (val) this.setAttribute('disabled', '');
    else this.removeAttribute('disabled');
  }

  // ── String attribute pattern ──
  get value() { return this.getAttribute('value') || ''; }
  set value(val) {
    // Anti-loop: chỉ set nếu khác
    if (this.getAttribute('value') !== val) {
      this.setAttribute('value', val);
    }
  }

  // ── Complex data: property only, KHÔNG reflect ──
  #config = {};
  get config() { return { ...this.#config }; }
  set config(val) {
    this.#config = val;
    this._render();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return; // Anti-loop guard
    this._render();
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  _render() {
    this.shadowRoot.innerHTML = `<slot></slot>`;
  }
}
customElements.define('demo-reflection', DemoReflection);


// ═══════════════════════════════════════════════════════════════════════
// RULE 3: NAMING CONVENTIONS
// ═══════════════════════════════════════════════════════════════════════

/**
 * TAG NAMES
 * ─────────
 * ✓ PHẢI có dấu gạch ngang: nova-button, my-app
 * ✓ Dùng prefix nhất quán: nova-*, mat-*, ant-*
 * ✗ Tránh prefix quá chung: app-*, x-* (dễ xung đột)
 * ✗ Tránh tên quá dài: my-super-awesome-navigation-sidebar-menu
 *
 * EVENT NAMES
 * ───────────
 * ✓ Prefix tránh xung đột: "nova-change", "nova-select"
 * ✗ Không dùng tên native: "click", "change", "input"
 *    (native events có behavior đặc biệt, override gây confuse)
 *
 * ATTRIBUTE vs PROPERTY NAMES
 * ───────────────────────────
 * ✓ Attributes: kebab-case: icon-left, max-length, aria-label
 * ✓ Properties: camelCase: iconLeft, maxLength, ariaLabel
 * ✓ Reflect attributes sang properties với case conversion:
 *    icon-left (attr) ↔ iconLeft (prop)
 *
 * CSS CUSTOM PROPERTIES
 * ─────────────────────
 * ✓ Prefix: --nova-color-primary, --nova-spacing-md
 * ✓ Semantic names: --nova-color-danger (not --nova-color-red)
 * ✗ Tránh: --primary (quá chung, dễ xung đột)
 */


// ═══════════════════════════════════════════════════════════════════════
// RULE 4: DEFENSIVE PROGRAMMING — Xử lý edge cases
// ═══════════════════════════════════════════════════════════════════════

/**
 * WEB COMPONENTS PHẢI "SỐNG SÓT" TRONG MỌI TÌNH HUỐNG
 * ────────────────────────────────────────────────────
 *
 * 1. Được tạo trước khi JS define:
 *    HTML parser gặp <nova-button> nhưng JS chưa tải xong
 *    → Browser coi là "unknown element" → sau khi define, browser "upgrade"
 *    → connectedCallback có thể chạy TRƯỚC constructor!
 *
 * 2. Được move giữa các DOM trees:
 *    disconnectedCallback() → connectedCallback() liên tục
 *    → Phải cleanup đúng cách, không giả sử chỉ connect 1 lần
 *
 * 3. Attributes thay đổi trước khi connect:
 *    document.createElement('nova-button')
 *    el.setAttribute('variant', 'primary')  ← Trước khi append vào DOM!
 *    document.body.appendChild(el)
 *
 * 4. Multiple instances trên cùng page
 * 5. Nested bên trong các Shadow DOMs khác
 * 6. Dùng trong framework (React, Vue, Angular)
 */

class DemoDefensive extends HTMLElement {
  static get observedAttributes() {
    return ['value'];
  }

  #initialized = false;
  #pendingValue = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#initialized = true;
      this._initialRender();
    }

    // Apply pending attribute changes
    if (this.#pendingValue !== null) {
      this._updateValue(this.#pendingValue);
      this.#pendingValue = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal) return;

    if (name === 'value') {
      if (this.#initialized) {
        this._updateValue(newVal);
      } else {
        // Chưa initialized → queue lại
        this.#pendingValue = newVal;
      }
    }
  }

  disconnectedCallback() {
    // Cleanup but DON'T reset #initialized
    // — element có thể được re-connect (DOM move)
  }

  _initialRender() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; padding: 0.5rem; font-family: 'Inter', sans-serif; }
      </style>
      <span id="output">${this.getAttribute('value') || 'No value'}</span>
    `;
  }

  _updateValue(val) {
    const output = this.shadowRoot?.getElementById('output');
    if (output) output.textContent = val || 'No value';
  }
}
customElements.define('demo-defensive', DemoDefensive);


// ═══════════════════════════════════════════════════════════════════════
// RULE 5: STYLING STRATEGIES — Cách cho user tuỳ chỉnh style
// ═══════════════════════════════════════════════════════════════════════

/**
 * 4 CÁCH CHO USER TUỲ CHỈNH STYLE CỦA WEB COMPONENTS
 * ────────────────────────────────────────────────────
 *
 * ┌────────────────────────┬──────────┬──────────────────────────────────┐
 * │ Cách                   │ Scope    │ Use case                        │
 * ├────────────────────────┼──────────┼──────────────────────────────────┤
 * │ 1. CSS Custom Props    │ Xuyên   │ Theming (colors, sizes, fonts)   │
 * │ 2. ::part()            │ Targeted │ Style specific internal parts    │
 * │ 3. :host-context()     │ Ancestor │ Style dựa trên parent context   │
 * │ 4. <slot> + ::slotted  │ Content  │ Style projected content          │
 * └────────────────────────┴──────────┴──────────────────────────────────┘
 */

class DemoStyleable extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    this.shadowRoot.innerHTML = `
      <style>
        /* ── 1. CSS Custom Properties ──
         * User override: nova-styleable { --btn-bg: red; }
         * Fallback nếu user không set: dùng giá trị default
         */
        .btn {
          background: var(--btn-bg, #6366f1);
          color: var(--btn-color, white);
          padding: var(--btn-padding, 0.5rem 1rem);
          border-radius: var(--btn-radius, 8px);
          border: none;
          cursor: pointer;
          font-family: 'Inter', sans-serif;
        }

        /*
         * ── 3. :host-context() ──
         * Style dựa trên ANCESTOR element.
         * Ví dụ: nếu ancestor có class "dark-theme"
         */
        :host-context(.dark-theme) .btn {
          background: var(--btn-bg, #818cf8);
        }
      </style>

      <!--
        ── 2. ::part() ──
        Expose internal parts để user style từ bên ngoài.
        part="button" → user CSS: demo-styleable::part(button) { ... }

        QUAN TRỌNG: Chỉ expose parts CẦN THIẾT.
        Expose quá nhiều = mất encapsulation advantage.
      -->
      <button class="btn" part="button">
        <slot></slot>
      </button>
    `;
  }
}
customElements.define('demo-styleable', DemoStyleable);

/**
 * USER SỬ DỤNG:
 *
 * <!-- 1. CSS Custom Properties -->
 * <style>
 *   demo-styleable {
 *     --btn-bg: #10b981;
 *     --btn-radius: 20px;
 *   }
 * </style>
 *
 * <!-- 2. ::part() -->
 * <style>
 *   demo-styleable::part(button) {
 *     font-size: 1.25rem;
 *     text-transform: uppercase;
 *   }
 * </style>
 *
 * <!-- 3. :host-context() -->
 * <div class="dark-theme">
 *   <demo-styleable>Auto Dark!</demo-styleable>
 * </div>
 *
 * <!-- 4. ::slotted() — Component bên trong style slotted content -->
 * <style>
 *   ::slotted(strong) { color: red; }
 * </style>
 */


// ═══════════════════════════════════════════════════════════════════════
// RULE 6: FRAMEWORK INTEROPERABILITY
// ═══════════════════════════════════════════════════════════════════════

/**
 * WEB COMPONENTS TRONG REACT / VUE / ANGULAR
 * ───────────────────────────────────────────
 *
 * React (trước v19):
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ Vấn đề: React truyền PROPS như attributes (always strings)     │
 * │                                                                  │
 * │ <nova-button onClick={handler}>                                 │
 * │ → React set attribute onclick="[object Object]" ← BUG!          │
 * │                                                                  │
 * │ Giải pháp: dùng ref                                             │
 * │ const ref = useRef();                                           │
 * │ useEffect(() => {                                               │
 * │   ref.current.addEventListener('click', handler);               │
 * │   ref.current.config = complexObject;  // Property, not attr    │
 * │ }, []);                                                          │
 * │ <nova-button ref={ref}>Click</nova-button>                      │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * React 19+:
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ React 19 hỗ trợ custom elements tốt hơn:                        │
 * │ - Properties được set đúng cách                                 │
 * │ - Event handlers hoạt động                                      │
 * │ - Server rendering với Declarative Shadow DOM                    │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Vue:
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ Vue 3 hỗ trợ Web Components rất tốt:                            │
 * │ <nova-button :variant="myVar" @nova-click="handler">            │
 * │                                                                  │
 * │ Cấu hình để Vue không warn "unknown element":                    │
 * │ app.config.compilerOptions.isCustomElement =                     │
 * │   tag => tag.startsWith('nova-');                                │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Angular:
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ Thêm CUSTOM_ELEMENTS_SCHEMA vào module:                         │
 * │ @NgModule({ schemas: [CUSTOM_ELEMENTS_SCHEMA] })                │
 * │                                                                  │
 * │ Property binding: [variant]="myVar"                              │
 * │ Event binding: (nova-click)="handler($event)"                    │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * BEST PRACTICES CHO INTEROP:
 * ✓ Attributes cho primitive values
 * ✓ Properties cho complex values
 * ✓ Custom Events (composed: true) cho output
 * ✓ Tránh override native element behavior
 * ✓ Document rõ public API (attributes, properties, events, CSS parts)
 */


// ═══════════════════════════════════════════════════════════════════════
// SUMMARY: PRODUCTION READINESS CHECKLIST
// ═══════════════════════════════════════════════════════════════════════
//
// ┌──────────────────────────────────────────────────────────────────────┐
// │              PRODUCTION READINESS CHECKLIST                         │
// │                                                                      │
// │  Architecture:                                                       │
// │  □ Descriptive, prefixed tag name (my-prefix-component)              │
// │  □ Clear public API: attributes, properties, events, CSS parts       │
// │  □ Shadow DOM for encapsulation                                      │
// │  □ Follows constructor rules                                        │
// │  □ Handles re-connection (moved in DOM)                             │
// │  □ Defensive against attribute timing issues                        │
// │                                                                      │
// │  Styling:                                                            │
// │  □ CSS Custom Properties for theming                                │
// │  □ ::part() for targeted external styling                           │
// │  □ Set :host display (not inline default)                            │
// │  □ Respect hidden attribute                                         │
// │  □ Support prefers-reduced-motion                                   │
// │  □ Support prefers-color-scheme                                     │
// │                                                                      │
// │  Performance:                                                        │
// │  □ Constructable Stylesheets                                        │
// │  □ Batched renders                                                  │
// │  □ Minimal constructor work                                         │
// │  □ Proper cleanup in disconnectedCallback                           │
// │                                                                      │
// │  Compatibility:                                                      │
// │  □ Works without framework                                          │
// │  □ Works with React, Vue, Angular                                   │
// │  □ SSR-ready with Declarative Shadow DOM                            │
// │  □ Graceful degradation without JS                                  │
// │                                                                      │
// │  Testing:                                                            │
// │  □ Unit tests for properties and attributes                         │
// │  □ Integration tests for events                                     │
// │  □ Accessibility audit                                              │
// │  □ Visual regression tests                                          │
// │  □ Cross-browser testing                                            │
// └──────────────────────────────────────────────────────────────────────┘

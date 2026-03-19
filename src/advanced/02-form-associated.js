/**
 * ████████████████████████████████████████████████████████████████████████
 * ADVANCED PATTERN #2: FORM-ASSOCIATED CUSTOM ELEMENTS
 * ████████████████████████████████████████████████████████████████████████
 *
 * ═══════════════════════════════════════════════════════════════════════
 * VẤN ĐỀ
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Custom Elements mặc định KHÔNG tham gia vào <form>:
 *
 *   <form>
 *     <input name="email" value="test@mail.com" />    ← FormData có!
 *     <nova-input name="phone" value="0123456789" />  ← FormData KHÔNG có!
 *   </form>
 *
 * Khi submit form:
 *   - FormData chỉ chứa { email: "test@mail.com" }
 *   - nova-input bị BỎ QUA hoàn toàn
 *   - Validation, reset, disabled state... đều không hoạt động
 *
 * ═══════════════════════════════════════════════════════════════════════
 * GIẢI PHÁP: ElementInternals API
 * ═══════════════════════════════════════════════════════════════════════
 *
 * ElementInternals cho phép custom element:
 * 1. Tham gia FormData khi submit
 * 2. Sử dụng Constraint Validation API (setValidity, reportValidity...)
 * 3. Phản ứng với form reset
 * 4. Nhận label association (<label for="...">)
 * 5. Set default ARIA role/properties
 *
 * Các bước:
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ 1. Khai báo: static formAssociated = true;                         │
 * │ 2. Constructor: this.#internals = this.attachInternals();           │
 * │ 3. Gọi: this.#internals.setFormValue(value) khi value thay đổi     │
 * │ 4. (Tuỳ chọn) Implement formResetCallback(), formStateRestoreCallback() │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * Browser support: Chrome 77+, Firefox 93+, Safari 16.4+, Edge 79+
 */

class NovaFormInput extends HTMLElement {
  /**
   * ✦ BƯỚC 1: Khai báo Form Association
   * ────────────────────────────────────
   * static formAssociated = true cho trình duyệt biết:
   * "Element này MUỐN tham gia vào form như native input"
   *
   * Khi flag này = true, trình duyệt sẽ:
   * - Thêm element vào form.elements collection
   * - Gọi các form lifecycle callbacks
   * - Cho phép element submit giá trị
   */
  static formAssociated = true;

  static get observedAttributes() {
    return ['label', 'name', 'type', 'value', 'required', 'pattern',
            'min', 'max', 'minlength', 'maxlength', 'disabled', 'placeholder'];
  }

  /**
   * ✦ PRIVATE FIELDS (ES2022)
   * ─────────────────────────
   * Dùng # prefix tạo true private fields.
   * Bên ngoài KHÔNG THỂ truy cập this.#internals
   * → An toàn hơn convention _underscore
   */
  #internals;
  #value = '';

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    /**
     * ✦ BƯỚC 2: attachInternals()
     * ────────────────────────────
     * Giống attachShadow(), gọi 1 lần trong constructor.
     * Trả về ElementInternals object với các method:
     *
     * - setFormValue(value)      → Set giá trị gửi khi submit
     * - setValidity(flags, msg)  → Set validation state
     * - reportValidity()         → Hiện validation UI
     * - checkValidity()          → Check hợp lệ (không hiện UI)
     * - form                     → Reference đến parent <form>
     * - labels                   → Associated <label> elements
     * - willValidate             → Element có tham gia validation?
     */
    this.#internals = this.attachInternals();

    // Set default ARIA role — screen readers biết đây là textbox
    this.#internals.ariaRole = 'textbox';
  }

  connectedCallback() {
    this._render();
    this._bindEvents();
  }

  attributeChangedCallback() {
    this._render();
    this._bindEvents();
  }

  // ═══════════════════════════════════════════════════════════════
  // PROPERTY: value (đồng bộ với form)
  // ═══════════════════════════════════════════════════════════════

  get value() { return this.#value; }
  set value(val) {
    this.#value = val;

    /**
     * ✦ BƯỚC 3: setFormValue()
     * ─────────────────────────
     * Mỗi khi value thay đổi, BÁO CHO FORM biết.
     *
     * Khi form submit, giá trị này sẽ xuất hiện trong FormData
     * với key = this.getAttribute('name').
     *
     * Tham số: setFormValue(value, state?)
     * - value: Giá trị gửi lên server
     * - state: (tuỳ chọn) Trạng thái nội bộ cho form restore
     */
    this.#internals.setFormValue(val);

    this._validate();

    const input = this.shadowRoot?.querySelector('input');
    if (input && input.value !== val) input.value = val;
  }

  // ═══════════════════════════════════════════════════════════════
  // VALIDATION — Constraint Validation API
  // ═══════════════════════════════════════════════════════════════

  _validate() {
    const value = this.#value;
    const required = this.hasAttribute('required');
    const pattern = this.getAttribute('pattern');
    const minLength = this.getAttribute('minlength');
    const maxLength = this.getAttribute('maxlength');

    /**
     * ✦ setValidity(flags, message, anchor)
     * ──────────────────────────────────────
     * flags: Object với các boolean properties:
     *   - valueMissing: required nhưng rỗng
     *   - typeMismatch: sai type (email, url...)
     *   - patternMismatch: không match pattern regex
     *   - tooShort: ngắn hơn minlength
     *   - tooLong: dài hơn maxlength
     *   - rangeUnderflow: nhỏ hơn min
     *   - rangeOverflow: lớn hơn max
     *   - customError: lỗi tuỳ chỉnh
     *
     * message: Text hiển thị khi validation fail
     * anchor: Element để hiện validation popup gần đó
     */
    const anchor = this.shadowRoot?.querySelector('input');

    if (required && !value) {
      this.#internals.setValidity(
        { valueMissing: true },
        'This field is required',
        anchor
      );
      this._showError('This field is required');
      return false;
    }

    if (pattern && value) {
      const regex = new RegExp(`^${pattern}$`);
      if (!regex.test(value)) {
        this.#internals.setValidity(
          { patternMismatch: true },
          'Value does not match the required pattern',
          anchor
        );
        this._showError('Value does not match the required pattern');
        return false;
      }
    }

    if (minLength && value.length < parseInt(minLength, 10)) {
      this.#internals.setValidity(
        { tooShort: true },
        `Minimum ${minLength} characters required`,
        anchor
      );
      this._showError(`Minimum ${minLength} characters required`);
      return false;
    }

    if (maxLength && value.length > parseInt(maxLength, 10)) {
      this.#internals.setValidity(
        { tooLong: true },
        `Maximum ${maxLength} characters allowed`,
        anchor
      );
      this._showError(`Maximum ${maxLength} characters allowed`);
      return false;
    }

    // Valid! — clear all validation flags
    this.#internals.setValidity({});
    this._showError('');
    return true;
  }

  _showError(message) {
    const errorEl = this.shadowRoot?.querySelector('.error');
    if (errorEl) errorEl.textContent = message;
  }

  // ═══════════════════════════════════════════════════════════════
  // FORM LIFECYCLE CALLBACKS — Đặc biệt cho Form-Associated Elements
  // ═══════════════════════════════════════════════════════════════

  /**
   * ✦ formResetCallback()
   * ──────────────────────
   * Gọi khi user nhấn <button type="reset"> hoặc form.reset().
   * Custom element cần tự reset state về giá trị ban đầu.
   *
   * Native <input> tự động reset — custom element thì KHÔNG,
   * vì trình duyệt không biết "reset" nghĩa là gì với element bạn.
   */
  formResetCallback() {
    this.#value = '';
    this.#internals.setFormValue('');
    this.#internals.setValidity({});
    const input = this.shadowRoot?.querySelector('input');
    if (input) input.value = '';
    this._showError('');
  }

  /**
   * ✦ formDisabledCallback(isDisabled)
   * ───────────────────────────────────
   * Gọi khi element bị disabled (trực tiếp hoặc qua <fieldset disabled>).
   * Custom element cần tự handle visual disabled state.
   */
  formDisabledCallback(isDisabled) {
    const input = this.shadowRoot?.querySelector('input');
    if (input) input.disabled = isDisabled;
    this.style.opacity = isDisabled ? '0.5' : '1';
  }

  /**
   * ✦ formStateRestoreCallback(state, mode)
   * ────────────────────────────────────────
   * Gọi khi trình duyệt khôi phục form state (back/forward navigation,
   * hoặc auto-fill). Param `mode` có thể là "restore" hoặc "autocomplete".
   */
  formStateRestoreCallback(state, mode) {
    if (mode === 'restore' || mode === 'autocomplete') {
      this.value = state;
    }
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER & EVENTS
  // ═══════════════════════════════════════════════════════════════

  _render() {
    const label = this.getAttribute('label') || '';
    const placeholder = this.getAttribute('placeholder') || '';
    const type = this.getAttribute('type') || 'text';
    const required = this.hasAttribute('required');
    const disabled = this.hasAttribute('disabled');

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: 'Inter', sans-serif;
          margin-bottom: 1rem;
        }

        label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: #1e293b;
          margin-bottom: 4px;
        }

        label .required { color: #ef4444; }

        input {
          width: 100%;
          padding: 0.625rem 0.875rem;
          border: 1.5px solid #e2e8f0;
          border-radius: 8px;
          font-family: inherit;
          font-size: 1rem;
          color: #1e293b;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          background: white;
          box-sizing: border-box;
        }

        input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
        }

        input:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
        }

        /* :user-invalid — CSS pseudo-class cho constraint validation */
        input:user-invalid {
          border-color: #ef4444;
        }
        input:user-invalid:focus {
          box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
        }

        .error {
          font-size: 0.75rem;
          color: #ef4444;
          margin-top: 4px;
          min-height: 1.1em;
        }
      </style>

      ${label ? `
        <label>
          ${label}${required ? ' <span class="required">*</span>' : ''}
        </label>
      ` : ''}
      <input
        type="${type}"
        placeholder="${placeholder}"
        value="${this.#value}"
        ${required ? 'required' : ''}
        ${disabled ? 'disabled' : ''}
      />
      <div class="error"></div>
    `;
  }

  _bindEvents() {
    const input = this.shadowRoot?.querySelector('input');
    if (!input) return;

    input.addEventListener('input', (e) => {
      this.value = e.target.value;
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    });

    input.addEventListener('change', () => {
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    });
  }
}

customElements.define('nova-form-input', NovaFormInput);

// ═══════════════════════════════════════════════════════════════════════
// DEMO: Form-Associated Custom Element trong action
// ═══════════════════════════════════════════════════════════════════════
//
// <form id="myForm">
//   <nova-form-input
//     name="username"
//     label="Username"
//     required
//     minlength="3"
//     placeholder="Enter username"
//   ></nova-form-input>
//
//   <nova-form-input
//     name="email"
//     label="Email"
//     type="email"
//     required
//     pattern="[^@]+@[^@]+\.[a-zA-Z]{2,}"
//     placeholder="you@example.com"
//   ></nova-form-input>
//
//   <button type="submit">Submit</button>
//   <button type="reset">Reset</button>
// </form>
//
// <script>
//   document.getElementById('myForm').addEventListener('submit', (e) => {
//     e.preventDefault();
//     const data = new FormData(e.target);
//     console.log(Object.fromEntries(data));
//     // Output: { username: "john", email: "john@example.com" }
//     // ✓ Custom elements giờ CÓ TRONG FormData!
//   });
// </script>
// ═══════════════════════════════════════════════════════════════════════

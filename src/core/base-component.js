/**
 * ====================================================================
 * NovaBaseComponent — Lớp cơ sở (Base Class) cho tất cả components
 * ====================================================================
 *
 * TẠI SAO CẦN BASE COMPONENT?
 * ----------------------------
 * Giống như trong OOP, ta tạo một lớp cha chứa các logic dùng chung:
 * - Tạo Shadow DOM
 * - Quản lý reactive properties (tự render lại khi prop thay đổi)
 * - Cung cấp lifecycle hooks thống nhất
 * - Inject theme styles tự động
 *
 * CÁC KHÁI NIỆM WEB COMPONENTS SỬ DỤNG:
 * ----------------------------------------
 * 1. Custom Elements API: class extends HTMLElement + customElements.define()
 * 2. Shadow DOM: Encapsulation CSS và DOM, tránh xung đột styles
 * 3. observedAttributes + attributeChangedCallback: Reactive attributes
 * 4. Lifecycle callbacks: connectedCallback, disconnectedCallback
 */

import { themeStyles } from '../theme/theme.js';

export class NovaBaseComponent extends HTMLElement {
  /**
   * OBSERVED ATTRIBUTES
   * -------------------
   * Khi khai báo static get observedAttributes(), trình duyệt sẽ tự động
   * gọi attributeChangedCallback() mỗi khi một attribute trong danh sách
   * này thay đổi trên HTML.
   *
   * Lớp con override getter này để thêm attributes cần theo dõi.
   */
  static get observedAttributes() {
    return [];
  }

  constructor() {
    // Bắt buộc gọi super() trước khi dùng `this`
    super();

    /**
     * SHADOW DOM
     * ----------
     * attachShadow({ mode: 'open' }) tạo một Shadow Root.
     * - mode: 'open' → cho phép truy cập từ bên ngoài qua element.shadowRoot
     * - mode: 'closed' → ẩn hoàn toàn, không truy cập được
     *
     * Shadow DOM giúp:
     * 1. CSS bên trong không "rò rỉ" ra ngoài
     * 2. CSS bên ngoài không ảnh hưởng vào trong (trừ CSS custom properties)
     * 3. DOM bên trong bị cô lập, querySelector từ ngoài không thấy
     */
    this.attachShadow({ mode: 'open' });

    // Internal state object — lớp con dùng để lưu trạng thái
    this._state = {};

    // Flag tránh render nhiều lần trong cùng một microtask
    this._renderScheduled = false;
  }

  /**
   * CONNECTED CALLBACK
   * ------------------
   * Được gọi khi element được thêm vào DOM (document).
   * Đây là nơi phù hợp để:
   * - Render lần đầu
   * - Thêm event listeners
   * - Fetch data
   */
  connectedCallback() {
    this._render();
    this.onConnected();
  }

  /**
   * DISCONNECTED CALLBACK
   * ---------------------
   * Được gọi khi element bị xoá khỏi DOM.
   * Đây là nơi phù hợp để:
   * - Dọn dẹp event listeners
   * - Huỷ timers, subscriptions
   * - Giải phóng resources
   */
  disconnectedCallback() {
    this.onDisconnected();
  }

  /**
   * ATTRIBUTE CHANGED CALLBACK
   * --------------------------
   * Được gọi khi một observed attribute thay đổi giá trị.
   * Params: name (tên attr), oldValue, newValue
   *
   * Ví dụ: <nova-button variant="primary"> → đổi thành variant="danger"
   * → attributeChangedCallback('variant', 'primary', 'danger')
   */
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.onAttributeChanged(name, oldValue, newValue);
      this.scheduleRender();
    }
  }

  // --- Hooks cho lớp con override ---
  onConnected() {}
  onDisconnected() {}
  onAttributeChanged(name, oldValue, newValue) {}

  /**
   * SCHEDULE RENDER (Batched Rendering)
   * ------------------------------------
   * Thay vì render ngay lập tức mỗi khi prop thay đổi,
   * ta "lên lịch" render vào microtask tiếp theo.
   *
   * Điều này giúp: nếu 5 attributes thay đổi cùng lúc,
   * component chỉ render LẠI 1 LẦN thay vì 5 lần.
   *
   * queueMicrotask() chạy sau synchronous code hiện tại
   * nhưng trước requestAnimationFrame/setTimeout.
   */
  scheduleRender() {
    if (!this._renderScheduled) {
      this._renderScheduled = true;
      queueMicrotask(() => {
        this._renderScheduled = false;
        this._render();
      });
    }
  }

  /**
   * INTERNAL RENDER
   * ---------------
   * Kết hợp:
   * 1. Theme styles (CSS custom properties cho toàn bộ library)
   * 2. Component styles (CSS riêng của từng component)
   * 3. Component template (HTML structure)
   *
   * Sau khi render xong, gọi onRendered() để lớp con
   * có thể thêm event listeners hoặc thao tác DOM.
   */
  _render() {
    const styles = this.styles();
    const template = this.render();

    this.shadowRoot.innerHTML = `
      <style>${themeStyles}</style>
      <style>${styles}</style>
      ${template}
    `;

    this.onRendered();
  }

  /**
   * Hook sau khi render — lớp con dùng để bind events, query DOM...
   */
  onRendered() {}

  /**
   * Lớp con override để return CSS string
   */
  styles() {
    return '';
  }

  /**
   * Lớp con override để return HTML template string
   */
  render() {
    return '';
  }

  /**
   * EMIT CUSTOM EVENT
   * -----------------
   * Web Components giao tiếp với bên ngoài qua Custom Events.
   *
   * - bubbles: true → event sẽ "nổi bọt" lên parent elements
   * - composed: true → event có thể vượt qua Shadow DOM boundary
   *
   * Ví dụ: this.emit('change', { value: 'hello' })
   * Bên ngoài: element.addEventListener('change', e => e.detail.value)
   */
  emit(eventName, detail = {}) {
    this.dispatchEvent(
      new CustomEvent(eventName, {
        detail,
        bubbles: true,
        composed: true,
      })
    );
  }

  /**
   * STATE MANAGEMENT
   * ----------------
   * Cung cấp setState tương tự React.
   * Merge state mới vào state cũ, rồi trigger re-render.
   */
  setState(newState) {
    this._state = { ...this._state, ...newState };
    this.scheduleRender();
  }

  getState() {
    return { ...this._state };
  }
}

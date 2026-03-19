/**
 * ████████████████████████████████████████████████████████████████████████
 * PATTERN #1: COMPONENT COMMUNICATION — 6 cách giao tiếp
 * ████████████████████████████████████████████████████████████████████████
 *
 * Web Components KHÔNG có built-in state management hay data binding.
 * Cần chọn pattern giao tiếp phù hợp cho từng tình huống.
 *
 * ═══════════════════════════════════════════════════════════════════════
 * TỔNG QUAN 6 PATTERNS:
 * ═══════════════════════════════════════════════════════════════════════
 *
 * ┌─────────────────────┬──────────────────┬────────────────────────────┐
 * │ Pattern             │ Hướng dữ liệu   │ Khi nào dùng              │
 * ├─────────────────────┼──────────────────┼────────────────────────────┤
 * │ 1. Attributes/Props │ Parent → Child   │ Truyền config, data đơn   │
 * │ 2. Custom Events    │ Child → Parent   │ Thông báo user action      │
 * │ 3. Event Bus        │ Any → Any        │ Siblings, unrelated comps  │
 * │ 4. Context Protocol │ Ancestor → Deep  │ Theme, auth, i18n          │
 * │ 5. Mediator         │ Centralized      │ Complex workflows          │
 * │ 6. Refs/Direct      │ Parent → Child   │ Gọi method trực tiếp       │
 * └─────────────────────┴──────────────────┴────────────────────────────┘
 */


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 1: ATTRIBUTES & PROPERTIES (Parent → Child)
// ═══════════════════════════════════════════════════════════════════════

/**
 * Cách đơn giản nhất: parent set attribute/property cho child.
 *
 * <parent-comp>                     ← Parent
 *   <child-comp name="John">       ← Child nhận data qua attribute
 *   </child-comp>
 * </parent-comp>
 *
 * Attribute: luôn là string, phù hợp cho dữ liệu đơn giản
 * Property: có thể là bất kỳ type nào (object, array, function...)
 *
 * BEST PRACTICE:
 * ✓ Primitive values → dùng attributes (string, number, boolean)
 * ✓ Complex values → dùng properties (object, array)
 * ✓ "Reflect" properties quan trọng thành attributes (cho CSS selector)
 *
 * ANTI-PATTERN:
 * ✗ Truyền object qua attribute bằng JSON.stringify — chậm và xấu
 * ✗ Quá nhiều attributes (>10) → cân nhắc dùng 1 config object property
 */


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 2: CUSTOM EVENTS (Child → Parent) — Đã dùng trong nova-input
// ═══════════════════════════════════════════════════════════════════════

/**
 * ANATOMY CỦA CUSTOM EVENT
 * ─────────────────────────
 * new CustomEvent('event-name', {
 *   detail: { ... },   ← Data payload
 *   bubbles: true,     ← Event nổi bọt lên ancestor elements
 *   composed: true,    ← Event xuyên qua Shadow DOM boundary
 *   cancelable: true,  ← Event có thể bị preventDefault()
 * })
 *
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ QUAN TRỌNG: bubbles vs composed                                 │
 * │                                                                  │
 * │ bubbles: true, composed: false                                   │
 * │ → Event nổi bọt TRONG Shadow DOM nhưng KHÔNG thoát ra ngoài     │
 * │ → Dùng cho internal communication                                │
 * │                                                                  │
 * │ bubbles: true, composed: true                                    │
 * │ → Event nổi bọt VÀ thoát ra ngoài Shadow DOM                    │
 * │ → Dùng cho parent/ancestor lắng nghe                            │
 * │                                                                  │
 * │ bubbles: false, composed: true                                   │
 * │ → Event KHÔNG nổi bọt nhưng thoát Shadow DOM                    │
 * │ → Chỉ direct listener trên element nhận được                    │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * BEST PRACTICE:
 * ✓ Prefix event names: "nova-change" thay vì "change"
 * ✓ Luôn set composed: true nếu muốn parent nghe được
 * ✓ Đặt data có ý nghĩa vào detail (không quá nested)
 * ✓ Dùng cancelable khi parent có thể "chặn" action
 */

class DemoChild extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <button id="btn">Send Message to Parent</button>
    `;
    this.shadowRoot.getElementById('btn')
      .addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('child-message', {
          detail: { text: 'Hello from child!', timestamp: Date.now() },
          bubbles: true,
          composed: true,
        }));
      });
  }
}
customElements.define('demo-child', DemoChild);


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 3: EVENT BUS (Any ↔ Any) — Pub/Sub pattern
// ═══════════════════════════════════════════════════════════════════════

/**
 * EVENT BUS — Kênh giao tiếp trung tâm
 * ─────────────────────────────────────
 * Khi components KHÔNG CÓ quan hệ parent-child (siblings, hoặc ở
 * hoàn toàn khác cây DOM), Custom Events không đủ vì:
 * - Events chỉ nổi bọt LÊN (child → parent), không đi NGANG
 * - Siblings không thể lắng nghe events của nhau
 *
 * Event Bus = một object trung gian mà TẤT CẢ components đều biết.
 *
 * ┌──────────┐     emit('cart:add')      ┌──────────┐
 * │ Product  │ ──────────────────────────→│          │
 * │ Card     │                            │  Event   │
 * │          │     on('cart:add')          │   Bus    │
 * │          │ ←──────────────────────────│          │
 * └──────────┘                            └──────────┘
 *                                              │
 *       on('cart:add')                         │
 * ┌──────────┐ ←───────────────────────────────┘
 * │ Cart     │
 * │ Badge    │ (Nhận notification, update count)
 * └──────────┘
 *
 * ƯU ĐIỂM:
 * ✓ Loose coupling — components không biết nhau
 * ✓ Dễ debug — log tất cả events ở 1 nơi
 * ✓ Cross-Shadow-DOM — không bị giới hạn bởi DOM hierarchy
 *
 * NHƯỢC ĐIỂM:
 * ✗ Global state — khó trace data flow trong app lớn
 * ✗ Memory leak nếu không unsubscribe
 * ✗ Không có TypeScript type safety (trừ khi wrap thêm)
 */

class EventBus {
  #listeners = new Map();

  /**
   * Đăng ký listener cho event
   * Trả về function unsubscribe để gọi khi cleanup
   */
  on(event, callback) {
    if (!this.#listeners.has(event)) {
      this.#listeners.set(event, new Set());
    }
    this.#listeners.get(event).add(callback);

    // Return unsubscribe function — QUAN TRỌNG cho memory management
    return () => {
      this.#listeners.get(event)?.delete(callback);
    };
  }

  /**
   * Đăng ký listener CHỈ CHẠY 1 LẦN rồi tự huỷ
   */
  once(event, callback) {
    const unsubscribe = this.on(event, (...args) => {
      callback(...args);
      unsubscribe();
    });
    return unsubscribe;
  }

  /**
   * Phát event đến tất cả listeners đã đăng ký
   */
  emit(event, data) {
    this.#listeners.get(event)?.forEach(cb => {
      try {
        cb(data);
      } catch (err) {
        console.error(`EventBus error in "${event}" handler:`, err);
      }
    });
  }

  /**
   * Xoá tất cả listeners (cleanup)
   */
  clear() {
    this.#listeners.clear();
  }
}

// Singleton instance — toàn app dùng chung 1 bus
export const eventBus = new EventBus();

// ── Demo: Product Card emit "add to cart" ──

class DemoProductCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    const name = this.getAttribute('name') || 'Product';
    const price = this.getAttribute('price') || '0';

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: 'Inter', sans-serif; }
        .product {
          padding: 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }
        .product__name { font-weight: 600; }
        .product__price { color: #6366f1; margin: 0.5rem 0; }
        button {
          padding: 0.5rem 1rem;
          background: #6366f1;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-family: inherit;
        }
      </style>
      <div class="product">
        <div class="product__name">${name}</div>
        <div class="product__price">$${price}</div>
        <button id="addBtn">Add to Cart</button>
      </div>
    `;

    this.shadowRoot.getElementById('addBtn')
      .addEventListener('click', () => {
        // Gửi message qua Event Bus
        eventBus.emit('cart:add', { name, price: parseFloat(price) });
      });
  }
}
customElements.define('demo-product-card', DemoProductCard);

// ── Demo: Cart Badge nhận "add to cart" ──

class DemoCartBadge extends HTMLElement {
  #count = 0;
  #unsubscribe;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();

    /**
     * SUBSCRIBE + STORE UNSUBSCRIBE FUNCTION
     * ───────────────────────────────────────
     * LƯU lại unsubscribe function để gọi khi component bị remove.
     * Đây là BEST PRACTICE tránh memory leak.
     */
    this.#unsubscribe = eventBus.on('cart:add', (item) => {
      this.#count++;
      this._render();
    });
  }

  disconnectedCallback() {
    // CLEANUP — tránh memory leak
    this.#unsubscribe?.();
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: inline-flex; font-family: 'Inter', sans-serif; }
        .cart {
          position: relative;
          padding: 0.5rem 1rem;
          background: #f1f5f9;
          border-radius: 8px;
          font-size: 1.2em;
        }
        .cart__badge {
          position: absolute;
          top: -6px; right: -6px;
          background: #ef4444;
          color: white;
          font-size: 0.65rem;
          font-weight: 700;
          min-width: 18px;
          height: 18px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 4px;
        }
      </style>
      <div class="cart">
        🛒
        ${this.#count > 0 ? `<span class="cart__badge">${this.#count}</span>` : ''}
      </div>
    `;
  }
}
customElements.define('demo-cart-badge', DemoCartBadge);


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 4: CONTEXT PROTOCOL (Ancestor → Deep Descendants)
// ═══════════════════════════════════════════════════════════════════════

/**
 * CONTEXT PROTOCOL — Truyền dữ liệu xuyên cây component
 * ──────────────────────────────────────────────────────
 * Giống React Context — tránh "prop drilling":
 *
 *   <app-root>          ← Context Provider (cung cấp theme)
 *     <header-bar>
 *       <nav-menu>
 *         <menu-item>   ← Context Consumer (cần theme — 3 cấp sâu!)
 *
 * Không có Context, ta phải truyền theme qua 3 cấp:
 *   app-root → header-bar → nav-menu → menu-item (prop drilling)
 *
 * Với Context Protocol:
 *   menu-item dispatch event "context-request"
 *   → Event nổi bọt lên
 *   → app-root (Provider) bắt event và cung cấp data
 *
 * Đây là OPEN STANDARD được Lit, FAST, và nhiều library áp dụng:
 * https://github.com/webcomponents-cg/community-protocols/blob/main/proposals/context.md
 */

/**
 * ContextRequestEvent
 * ───────────────────
 * Event đặc biệt mà Consumer dispatch để "xin" data từ Provider.
 * Provider lắng nghe event này và gọi callback để cung cấp data.
 */
class ContextRequestEvent extends Event {
  /**
   * @param {string|symbol} context - Key xác định loại context
   * @param {Function} callback - Provider gọi callback(value, unsubscribe?) để trả data
   * @param {boolean} subscribe - true nếu Consumer muốn nhận updates liên tục
   */
  constructor(context, callback, subscribe = false) {
    super('context-request', { bubbles: true, composed: true });
    this.context = context;
    this.callback = callback;
    this.subscribe = subscribe;
  }
}

/**
 * ContextProvider Mixin
 * ─────────────────────
 * Mixin pattern: thêm chức năng Provider vào bất kỳ element nào.
 *
 * Mixin là function nhận superclass và trả về class mới:
 *   class MyApp extends ContextProviderMixin(HTMLElement) { ... }
 *
 * MIXIN VS INHERITANCE:
 * - Inheritance: chỉ kế thừa 1 class (JavaScript single inheritance)
 * - Mixin: có thể kết hợp nhiều mixins (composition over inheritance)
 */
export function ContextProviderMixin(superclass) {
  return class extends superclass {
    #contextValues = new Map();
    #subscribers = new Map();

    /**
     * Đăng ký giá trị cho context key
     */
    provideContext(contextKey, value) {
      this.#contextValues.set(contextKey, value);

      // Notify existing subscribers
      this.#subscribers.get(contextKey)?.forEach(cb => cb(value));
    }

    connectedCallback() {
      super.connectedCallback?.();

      /**
       * PROVIDER lắng nghe context-request events
       * từ bất kỳ descendant nào (bubbles + composed)
       */
      this.addEventListener('context-request', (e) => {
        const { context, callback, subscribe } = e;

        if (this.#contextValues.has(context)) {
          // Cung cấp giá trị hiện tại
          const value = this.#contextValues.get(context);

          if (subscribe) {
            // Consumer muốn nhận updates → lưu callback
            if (!this.#subscribers.has(context)) {
              this.#subscribers.set(context, new Set());
            }
            const unsub = () => this.#subscribers.get(context)?.delete(callback);
            this.#subscribers.get(context).add(callback);
            callback(value, unsub);
          } else {
            // One-time request
            callback(value);
          }

          // Ngăn event tiếp tục nổi bọt (Provider đã handle)
          e.stopPropagation();
        }
      });
    }
  };
}

/**
 * ContextConsumer Mixin
 * ─────────────────────
 * Thêm chức năng Consumer vào element.
 */
export function ContextConsumerMixin(superclass) {
  return class extends superclass {
    #unsubscribers = [];

    /**
     * Request giá trị từ nearest Provider ancestor.
     * @param {string|symbol} contextKey
     * @param {Function} callback - Nhận (value, unsubscribe?)
     * @param {boolean} subscribe - true để nhận updates
     */
    requestContext(contextKey, callback, subscribe = false) {
      this.dispatchEvent(
        new ContextRequestEvent(contextKey, (value, unsub) => {
          if (unsub) this.#unsubscribers.push(unsub);
          callback(value);
        }, subscribe)
      );
    }

    disconnectedCallback() {
      super.disconnectedCallback?.();
      this.#unsubscribers.forEach(unsub => unsub());
      this.#unsubscribers = [];
    }
  };
}


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 5: MEDIATOR (Centralized control)
// ═══════════════════════════════════════════════════════════════════════

/**
 * MEDIATOR PATTERN
 * ────────────────
 * Một object trung tâm điều phối giao tiếp giữa các components.
 * Khác Event Bus ở chỗ: Mediator BIẾT về các components cụ thể
 * và chứa LOGIC điều phối, không chỉ forward messages.
 *
 * Phù hợp cho:
 * - Wizard/multi-step form (step 1 → validate → step 2)
 * - Dashboard (filter component → update chart + table + map)
 * - Chat application (input → message list + typing indicator)
 *
 * ┌──────────┐                      ┌──────────┐
 * │ Filter   │ ←── coordinates ───→ │ Mediator │
 * └──────────┘                      └────┬─────┘
 *                                        │
 *       ┌────────────────────────────────┼─────────────────┐
 *       ▼                                ▼                 ▼
 * ┌──────────┐                    ┌──────────┐      ┌──────────┐
 * │  Chart   │                    │  Table   │      │   Map    │
 * └──────────┘                    └──────────┘      └──────────┘
 */

export class DashboardMediator {
  #components = new Map();

  register(name, component) {
    this.#components.set(name, component);
  }

  unregister(name) {
    this.#components.delete(name);
  }

  /**
   * Mediator chứa LOGIC — không chỉ forward events
   */
  onFilterChange(filters) {
    const chart = this.#components.get('chart');
    const table = this.#components.get('table');
    const summary = this.#components.get('summary');

    // Logic: nếu date range > 1 năm, chart hiện monthly, ngược lại daily
    const granularity = filters.dateRange > 365 ? 'monthly' : 'daily';

    chart?.updateData(filters, granularity);
    table?.refresh(filters);
    summary?.recalculate(filters);
  }
}


// ═══════════════════════════════════════════════════════════════════════
// PATTERN 6: DIRECT REFERENCE (Refs) — Parent gọi method trực tiếp
// ═══════════════════════════════════════════════════════════════════════

/**
 * DIRECT METHOD CALL
 * ──────────────────
 * Parent element truy cập child element và gọi public methods.
 *
 *   const modal = document.getElementById('myModal');
 *   modal.show();      ← Gọi method trực tiếp
 *   modal.hide();
 *   modal.value = 'x'; ← Set property trực tiếp
 *
 * Đây là cách ĐƠNG GIẢN NHẤT nhưng:
 * ✓ Dùng cho: parent-child trực tiếp, imperative actions (show/hide/focus)
 * ✗ Tránh dùng cho: cross-component communication, data flow phức tạp
 *
 * BEST PRACTICE:
 * - Chỉ expose public API rõ ràng
 * - Dùng # private fields để ẩn implementation
 * - Document rõ public methods/properties
 */

// ═══════════════════════════════════════════════════════════════════════
// BẢNG SO SÁNH TỔNG HỢP
// ═══════════════════════════════════════════════════════════════════════
//
// ┌─────────────┬──────────┬──────────┬──────────┬──────────┬───────────┐
// │ Tiêu chí    │ Attr/    │ Custom   │ Event    │ Context  │ Direct    │
// │             │ Props    │ Events   │ Bus      │ Protocol │ Refs      │
// ├─────────────┼──────────┼──────────┼──────────┼──────────┼───────────┤
// │ Coupling    │ Tight    │ Medium   │ Loose    │ Medium   │ Tight     │
// │ Direction   │ Down ↓   │ Up ↑     │ Any ↔    │ Down ↓   │ Down ↓    │
// │ Complexity  │ Low      │ Low      │ Medium   │ High     │ Low       │
// │ Scalability │ Low      │ Medium   │ High     │ High     │ Low       │
// │ Debug ease  │ Easy     │ Medium   │ Hard     │ Medium   │ Easy      │
// │ Cross-shadow│ No       │ Yes*     │ Yes      │ Yes      │ No        │
// └─────────────┴──────────┴──────────┴──────────┴──────────┴───────────┘
//
// * composed: true required

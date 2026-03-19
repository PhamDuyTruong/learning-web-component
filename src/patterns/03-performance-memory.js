/**
 * ████████████████████████████████████████████████████████████████████████
 * PATTERN #3: PERFORMANCE & MEMORY MANAGEMENT
 * ████████████████████████████████████████████████████████████████████████
 *
 * Web Components có những "bẫy" performance mà developer mới thường gặp.
 * File này cover các patterns tối ưu và cách tránh memory leaks.
 */


// ═══════════════════════════════════════════════════════════════════════
// ANTI-PATTERN 1: innerHTML THAY THẾ TOÀN BỘ DOM MỖI LẦN RENDER
// ═══════════════════════════════════════════════════════════════════════

/**
 * VẤN ĐỀ
 * ──────
 * Cách đơn giản nhất (và là cách ta dùng trong nova-ui):
 *
 *   this.shadowRoot.innerHTML = `<div>${this.value}</div>`;
 *
 * Mỗi lần render:
 * 1. XOÁ toàn bộ DOM cũ (bao gồm event listeners!)
 * 2. Parse HTML string thành DOM nodes
 * 3. Insert DOM nodes mới
 * 4. Phải gắn lại EVENT LISTENERS (vì DOM cũ đã bị xoá)
 *
 * Hệ quả:
 * ✗ Chậm — parse HTML mỗi lần
 * ✗ Mất event listeners — phải bind lại
 * ✗ Mất focus state — input đang gõ sẽ mất focus
 * ✗ Animation bị reset
 * ✗ Scroll position bị reset
 *
 * ═══════════════════════════════════════════════════════════════════════
 * GIẢI PHÁP: Nhiều cấp độ tối ưu
 * ═══════════════════════════════════════════════════════════════════════
 */


// ─────────────────────────────────────────────────────────────────────
// GIẢI PHÁP 1: <template> + cloneNode — Parse 1 lần
// ─────────────────────────────────────────────────────────────────────

/**
 * <template> element đặc biệt: content bên trong KHÔNG được render,
 * nhưng đã được PARSE thành DocumentFragment và lưu sẵn.
 *
 * .cloneNode(true) tạo deep copy NHANH HƠN nhiều so với parse HTML.
 *
 * ┌────────────────────────────────────────────┐
 * │ Parse HTML string: ~0.5ms mỗi lần         │
 * │ cloneNode:         ~0.05ms mỗi lần (10x)  │
 * └────────────────────────────────────────────┘
 */

const cardTemplate = document.createElement('template');
cardTemplate.innerHTML = `
  <style>
    :host { display: block; }
    .card {
      padding: 1rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-family: 'Inter', sans-serif;
    }
    .card__title { font-weight: 600; margin-bottom: 0.5rem; }
    .card__body { color: #64748b; }
  </style>
  <div class="card">
    <div class="card__title"><slot name="title"></slot></div>
    <div class="card__body"><slot></slot></div>
  </div>
`;

class DemoTemplateCard extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    // cloneNode(true) = deep clone. NHANH hơn innerHTML!
    shadow.appendChild(cardTemplate.content.cloneNode(true));
  }
}
customElements.define('demo-template-card', DemoTemplateCard);


// ─────────────────────────────────────────────────────────────────────
// GIẢI PHÁP 2: Targeted DOM Updates — Chỉ update phần thay đổi
// ─────────────────────────────────────────────────────────────────────

/**
 * Thay vì thay thế toàn bộ DOM, chỉ cập nhật DOM NODES cụ thể.
 * Giống React's reconciliation, nhưng thủ công.
 *
 * Lợi ích:
 * ✓ Giữ event listeners (không cần bind lại)
 * ✓ Giữ focus state
 * ✓ Giữ animation state
 * ✓ Giữ scroll position
 * ✓ Nhanh hơn nhiều — chỉ thay đổi diff
 */

class DemoCounter extends HTMLElement {
  #count = 0;
  #countEl;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host { display: inline-flex; align-items: center; gap: 0.5rem; font-family: 'Inter', sans-serif; }
        button { padding: 0.25rem 0.75rem; border: 1.5px solid #e2e8f0; background: white;
                 border-radius: 6px; cursor: pointer; font-size: 1rem; }
        button:hover { border-color: #6366f1; }
        .count { font-weight: 600; min-width: 2ch; text-align: center; font-size: 1.25rem; }
      </style>
      <button id="dec">−</button>
      <span class="count" id="count">0</span>
      <button id="inc">+</button>
    `;

    this.#countEl = shadow.getElementById('count');

    /**
     * BIND EVENTS MỘT LẦN DUY NHẤT TRONG CONSTRUCTOR
     * ────────────────────────────────────────────────
     * Vì ta KHÔNG thay thế DOM, event listeners chỉ cần gắn 1 lần.
     */
    shadow.getElementById('dec').addEventListener('click', () => {
      this.#count--;
      this.#countEl.textContent = this.#count; // Targeted update!
    });

    shadow.getElementById('inc').addEventListener('click', () => {
      this.#count++;
      this.#countEl.textContent = this.#count; // Targeted update!
    });
  }
}
customElements.define('demo-counter', DemoCounter);


// ─────────────────────────────────────────────────────────────────────
// GIẢI PHÁP 3: Batched Updates — Gom nhiều changes thành 1 render
// ─────────────────────────────────────────────────────────────────────

/**
 * ĐÃ IMPLEMENT TRONG base-component.js — scheduleRender()
 *
 * Nhắc lại pattern:
 *
 *   // 5 attributes thay đổi:
 *   element.setAttribute('name', 'John');     // scheduleRender()
 *   element.setAttribute('age', '25');        // scheduleRender() — skip, đã scheduled
 *   element.setAttribute('email', '...');     // scheduleRender() — skip
 *   element.setAttribute('phone', '...');     // scheduleRender() — skip
 *   element.setAttribute('address', '...');   // scheduleRender() — skip
 *   // → CHỈ 1 LẦN render trong microtask tiếp theo
 *
 * Cơ chế:
 *
 *   scheduleRender() {
 *     if (!this._renderScheduled) {
 *       this._renderScheduled = true;
 *       queueMicrotask(() => {            ← Microtask queue
 *         this._renderScheduled = false;
 *         this._render();                 ← Render 1 lần duy nhất
 *       });
 *     }
 *   }
 *
 * Tại sao queueMicrotask thay vì requestAnimationFrame?
 * - queueMicrotask: chạy SAU synchronous code, TRƯỚC paint
 *   → Nhanh hơn, không có visual delay
 * - requestAnimationFrame: chạy TRƯỚC next paint (~16ms delay)
 *   → Phù hợp cho animations, nhưng quá chậm cho state updates
 */


// ═══════════════════════════════════════════════════════════════════════
// ANTI-PATTERN 2: MEMORY LEAKS — Quên cleanup
// ═══════════════════════════════════════════════════════════════════════

/**
 * COMMON MEMORY LEAKS TRONG WEB COMPONENTS
 * ─────────────────────────────────────────
 *
 * LEAK #1: Event listeners trên document/window
 * ──────────────────────────────────────────────
 * BAD:
 *   connectedCallback() {
 *     document.addEventListener('click', this.handleClick);
 *     // → Nếu element bị remove, listener VẪN CÒN!
 *     // → Closure giữ reference đến element → không GC được
 *   }
 *
 * GOOD:
 *   connectedCallback() {
 *     this._handleClick = (e) => { ... };
 *     document.addEventListener('click', this._handleClick);
 *   }
 *   disconnectedCallback() {
 *     document.removeEventListener('click', this._handleClick);
 *   }
 *
 *
 * LEAK #2: setInterval / setTimeout
 * ──────────────────────────────────
 * BAD:
 *   connectedCallback() {
 *     setInterval(() => this.update(), 1000);
 *     // → Timer chạy MÃI MÃI kể cả khi element bị remove
 *   }
 *
 * GOOD:
 *   connectedCallback() {
 *     this._timer = setInterval(() => this.update(), 1000);
 *   }
 *   disconnectedCallback() {
 *     clearInterval(this._timer);
 *   }
 *
 *
 * LEAK #3: Observer APIs (MutationObserver, IntersectionObserver, ResizeObserver)
 * ──────────────────────────────────────────────────────────────────────────────
 * BAD:
 *   connectedCallback() {
 *     new ResizeObserver(() => this.layout()).observe(this);
 *     // → Observer giữ reference, không bao giờ disconnect
 *   }
 *
 * GOOD:
 *   connectedCallback() {
 *     this._resizeObserver = new ResizeObserver(() => this.layout());
 *     this._resizeObserver.observe(this);
 *   }
 *   disconnectedCallback() {
 *     this._resizeObserver.disconnect();
 *   }
 *
 *
 * LEAK #4: Subscriptions (Event Bus, Stores, WebSocket...)
 * ────────────────────────────────────────────────────────
 * BAD:
 *   connectedCallback() {
 *     eventBus.on('update', (data) => this.refresh(data));
 *     // → Arrow function tạo closure mới mỗi lần → KHÔNG THỂ remove
 *   }
 *
 * GOOD:
 *   connectedCallback() {
 *     this._unsubscribe = eventBus.on('update', (data) => this.refresh(data));
 *   }
 *   disconnectedCallback() {
 *     this._unsubscribe();
 *   }
 */


// ─────────────────────────────────────────────────────────────────────
// PATTERN: AbortController — Cleanup gọn gàng hơn
// ─────────────────────────────────────────────────────────────────────

/**
 * AbortController cho phép huỷ NHIỀU event listeners CÙNG LÚC
 * bằng 1 lệnh signal.abort().
 *
 * Thay vì:
 *   disconnectedCallback() {
 *     document.removeEventListener('click', this._onClick);
 *     document.removeEventListener('scroll', this._onScroll);
 *     window.removeEventListener('resize', this._onResize);
 *     window.removeEventListener('keydown', this._onKeydown);
 *   }
 *
 * Chỉ cần:
 *   disconnectedCallback() {
 *     this._abortController.abort(); // Huỷ TẤT CẢ!
 *   }
 */

class DemoCleanComponent extends HTMLElement {
  #controller;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; padding: 1rem; font-family: 'Inter', sans-serif;
                border: 1px solid #e2e8f0; border-radius: 8px; }
        .info { font-size: 0.875rem; color: #64748b; }
      </style>
      <div>
        <strong>Clean Component</strong>
        <p class="info" id="info">Scroll or resize to see updates</p>
      </div>
    `;
  }

  connectedCallback() {
    /**
     * TẠO AbortController khi connect.
     * Truyền signal vào TẤT CẢ addEventListener calls.
     */
    this.#controller = new AbortController();
    const { signal } = this.#controller;

    const info = this.shadowRoot.getElementById('info');

    document.addEventListener('scroll', () => {
      info.textContent = `Scroll Y: ${window.scrollY}px`;
    }, { signal }); // ← signal option

    window.addEventListener('resize', () => {
      info.textContent = `Window: ${window.innerWidth}×${window.innerHeight}`;
    }, { signal }); // ← signal option

    document.addEventListener('keydown', (e) => {
      info.textContent = `Key pressed: ${e.key}`;
    }, { signal }); // ← signal option
  }

  disconnectedCallback() {
    /**
     * MỘT DÒNG — huỷ TẤT CẢ event listeners.
     * Gọn gàng, không thể quên cleanup.
     */
    this.#controller.abort();
  }
}
customElements.define('demo-clean-component', DemoCleanComponent);


// ─────────────────────────────────────────────────────────────────────
// PATTERN: Lazy Rendering — Chỉ render khi visible
// ─────────────────────────────────────────────────────────────────────

/**
 * INTERSECTION OBSERVER + WEB COMPONENTS
 * ───────────────────────────────────────
 * Nếu page có 1000 components nhưng user chỉ thấy 10,
 * tại sao render cả 1000?
 *
 * IntersectionObserver cho biết khi element XUẤT HIỆN trên viewport.
 * → Chỉ render khi visible → tiết kiệm CPU và memory
 */

class DemoLazyCard extends HTMLElement {
  #rendered = false;
  #observer;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    // Placeholder nhẹ — chỉ hiện skeleton
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        .skeleton {
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 8px;
          height: 120px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .card {
          padding: 1rem;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-family: 'Inter', sans-serif;
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      </style>
      <div class="skeleton" id="skeleton"></div>
    `;
  }

  connectedCallback() {
    /**
     * IntersectionObserver:
     * - rootMargin: '100px' → trigger 100px TRƯỚC khi vào viewport
     *   (pre-loading để tránh user thấy skeleton)
     * - threshold: 0 → trigger ngay khi 1 pixel xuất hiện
     */
    this.#observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.#rendered) {
            this.#rendered = true;
            this._renderContent();
            this.#observer.disconnect(); // Chỉ cần observe 1 lần
          }
        });
      },
      { rootMargin: '100px', threshold: 0 }
    );

    this.#observer.observe(this);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }

  _renderContent() {
    const skeleton = this.shadowRoot.getElementById('skeleton');
    if (!skeleton) return;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <strong>Lazy Loaded!</strong>
      <p style="color: #64748b; margin-top: 0.5rem;">
        Component này chỉ render khi scroll đến gần nó.
        Kiểm tra DevTools → bạn sẽ thấy nó load sau.
      </p>
    `;

    skeleton.replaceWith(card);
  }
}
customElements.define('demo-lazy-card', DemoLazyCard);


// ═══════════════════════════════════════════════════════════════════════
// PATTERN: Efficient List Rendering — Render danh sách lớn
// ═══════════════════════════════════════════════════════════════════════

/**
 * KHI CẦN RENDER DANH SÁCH LỚN (100+ items)
 * ───────────────────────────────────────────
 * Không nên tạo 1000 custom elements cùng lúc.
 *
 * Các kỹ thuật:
 * 1. DocumentFragment — batch DOM insertions
 * 2. Virtual scrolling — chỉ render items trong viewport
 * 3. requestIdleCallback — render dần khi browser rảnh
 */

class DemoListRenderer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    const count = parseInt(this.getAttribute('count') || '100', 10);

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: 'Inter', sans-serif; }
        .list { max-height: 300px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
        .item { padding: 0.5rem 1rem; border-bottom: 1px solid #f1f5f9; font-size: 0.875rem; }
        .item:last-child { border-bottom: none; }
        .stats { font-size: 0.75rem; color: #94a3b8; margin-top: 0.5rem; }
      </style>
      <div class="list" id="list"></div>
      <div class="stats" id="stats"></div>
    `;

    this._renderList(count);
  }

  /**
   * DOCUMENT FRAGMENT — Batch DOM insertions
   * ─────────────────────────────────────────
   * DocumentFragment là "virtual container" — các DOM operations
   * trên nó KHÔNG trigger reflow/repaint.
   *
   * Chỉ khi appendChild(fragment) vào DOM thật → 1 lần reflow.
   *
   * So sánh:
   *   BAD: 1000 appendChild vào DOM thật = 1000 reflows
   *   GOOD: 1000 appendChild vào Fragment + 1 appendChild = 1 reflow
   */
  _renderList(count) {
    const start = performance.now();
    const list = this.shadowRoot.getElementById('list');
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const item = document.createElement('div');
      item.className = 'item';
      item.textContent = `Item #${i + 1} — rendered efficiently with DocumentFragment`;
      fragment.appendChild(item);
    }

    list.appendChild(fragment); // 1 DOM operation, 1 reflow

    const elapsed = (performance.now() - start).toFixed(2);
    this.shadowRoot.getElementById('stats').textContent =
      `Rendered ${count} items in ${elapsed}ms using DocumentFragment`;
  }
}
customElements.define('demo-list-renderer', DemoListRenderer);


// ═══════════════════════════════════════════════════════════════════════
// TỔNG KẾT: PERFORMANCE CHECKLIST
// ═══════════════════════════════════════════════════════════════════════
//
// ┌──────────────────────────────────────────────────────────────────────┐
// │                    PERFORMANCE CHECKLIST                            │
// │                                                                      │
// │  Rendering:                                                          │
// │  □ Dùng adoptedStyleSheets thay vì <style> trong innerHTML           │
// │  □ Dùng <template> + cloneNode cho initial render                    │
// │  □ Targeted DOM updates cho re-renders (không innerHTML)             │
// │  □ Batch updates với queueMicrotask                                 │
// │  □ Lazy render với IntersectionObserver                             │
// │  □ DocumentFragment cho list rendering                              │
// │                                                                      │
// │  Memory:                                                             │
// │  □ removeEventListener trong disconnectedCallback                    │
// │  □ clearInterval/clearTimeout trong disconnectedCallback             │
// │  □ observer.disconnect() trong disconnectedCallback                  │
// │  □ Dùng AbortController cho nhiều listeners                         │
// │  □ Unsubscribe từ Event Bus/Store                                   │
// │  □ Nullify references lớn (WeakRef cho caching)                     │
// │                                                                      │
// │  General:                                                            │
// │  □ Static stylesheets (class-level, không instance-level)            │
// │  □ Tránh heavy work trong constructor                               │
// │  □ Defer non-critical work với requestIdleCallback                  │
// │  □ Profile với Chrome DevTools Performance tab                       │
// └──────────────────────────────────────────────────────────────────────┘

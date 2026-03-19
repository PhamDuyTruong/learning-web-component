/**
 * ████████████████████████████████████████████████████████████████████████
 * ADVANCED PATTERN #3: DECLARATIVE SHADOW DOM (DSD)
 * ████████████████████████████████████████████████████████████████████████
 *
 * ═══════════════════════════════════════════════════════════════════════
 * VẤN ĐỀ VỚI WEB COMPONENTS VÀ SSR
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Shadow DOM truyền thống (Imperative) YÊU CẦU JavaScript:
 *
 *   class MyElement extends HTMLElement {
 *     constructor() {
 *       super();
 *       this.attachShadow({ mode: 'open' });  ← CẦN JS!
 *       this.shadowRoot.innerHTML = '...';     ← CẦN JS!
 *     }
 *   }
 *
 * Hệ quả:
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ 1. KHÔNG THỂ Server-Side Render                                    │
 * │    Server gửi HTML → client thấy element TRỐNG cho đến khi         │
 * │    JS tải xong, parse xong, và chạy constructor                    │
 * │                                                                     │
 * │ 2. KHÔNG hoạt động khi JS bị tắt                                   │
 * │    Progressive enhancement bị phá vỡ                                │
 * │                                                                     │
 * │ 3. CLS (Cumulative Layout Shift)                                    │
 * │    Content nhảy khi component hydrate → Core Web Vitals xấu         │
 * │                                                                     │
 * │ 4. SEO hạn chế                                                      │
 * │    Crawler có thể không thấy content bên trong Shadow DOM            │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * ═══════════════════════════════════════════════════════════════════════
 * GIẢI PHÁP: DECLARATIVE SHADOW DOM
 * ═══════════════════════════════════════════════════════════════════════
 *
 * DSD cho phép tạo Shadow Root TRỰC TIẾP TRONG HTML, không cần JS:
 *
 *   <my-element>
 *     <template shadowrootmode="open">     ← Browser tự tạo Shadow Root!
 *       <style>
 *         .greeting { color: blue; }
 *       </style>
 *       <p class="greeting"><slot></slot></p>
 *     </template>
 *     Hello World                           ← Light DOM content
 *   </my-element>
 *
 * Khi HTML parser gặp <template shadowrootmode="open">:
 * 1. Tạo Shadow Root cho parent element (my-element)
 * 2. Đặt nội dung template vào Shadow Root
 * 3. XOÁ <template> element khỏi DOM
 *
 * Kết quả: Shadow DOM ĐÃ CÓ SẴN trước khi JS chạy!
 *
 * Browser support: Chrome 90+, Firefox 123+, Safari 16.4+
 */

// ═══════════════════════════════════════════════════════════════════════
// PATTERN 1: HYDRATION — JS "tiếp quản" DSD đã render sẵn
// ═══════════════════════════════════════════════════════════════════════

/**
 * HYDRATION FLOW
 * ──────────────
 * 1. Server gửi HTML với Declarative Shadow DOM (đã có content)
 * 2. User thấy content NGAY LẬP TỨC (không chờ JS)
 * 3. JS tải xong → class được define → browser "upgrade" element
 * 4. Constructor chạy, NHƯNG Shadow Root ĐÃ TỒN TẠI
 * 5. JS thêm interactivity (event listeners) mà không phá layout
 *
 *        Server HTML                    Sau khi JS hydrate
 *     ┌──────────────┐              ┌──────────────────────┐
 *     │ Shadow DOM   │              │ Shadow DOM            │
 *     │ (static)     │ ──JS tải──→  │ (interactive)         │
 *     │ Có content ✓ │              │ Có content ✓          │
 *     │ Không events │              │ Có event listeners ✓  │
 *     └──────────────┘              └──────────────────────┘
 */

class DemoGreeting extends HTMLElement {
  constructor() {
    super();

    /**
     * CHECK NẾU SHADOW ROOT ĐÃ CÓ SẴN (từ DSD)
     * ───────────────────────────────────────────
     * Nếu Shadow Root đã được tạo bởi Declarative Shadow DOM,
     * this.shadowRoot sẽ KHÔNG null.
     *
     * → KHÔNG gọi attachShadow() lần nữa (sẽ throw error!)
     * → Chỉ cần thêm event listeners và logic
     *
     * Nếu không có DSD (JS-only render), thì tạo Shadow Root mới.
     */
    if (!this.shadowRoot) {
      // Fallback: client-side rendering khi không có DSD
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `
        <style>
          .greeting {
            padding: 1rem;
            border-radius: 8px;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: white;
            font-family: 'Inter', sans-serif;
          }
          .greeting__name { font-weight: 600; }
          button {
            margin-top: 0.5rem;
            padding: 0.5rem 1rem;
            border: 2px solid white;
            background: transparent;
            color: white;
            border-radius: 6px;
            cursor: pointer;
            font-family: inherit;
          }
        </style>
        <div class="greeting">
          <p>Hello, <span class="greeting__name"><slot></slot></span>!</p>
          <button id="wave-btn">👋 Wave</button>
        </div>
      `;
    }

    // Hydration: thêm interactivity cho cả DSD và CSR
    this.shadowRoot.getElementById('wave-btn')
      ?.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('wave', {
          bubbles: true,
          composed: true,
        }));
      });
  }
}

customElements.define('demo-greeting', DemoGreeting);

// ═══════════════════════════════════════════════════════════════════════
// PATTERN 2: Streaming DSD — Server generate HTML cho mỗi component
// ═══════════════════════════════════════════════════════════════════════

/**
 * SERVER-SIDE RENDERING VỚI DSD
 * ──────────────────────────────
 * Trên server (Node.js), bạn có thể generate HTML chứa DSD:
 *
 * function renderGreeting(name) {
 *   return `
 *     <demo-greeting>
 *       <template shadowrootmode="open">
 *         <style>
 *           .greeting { ... }
 *         </style>
 *         <div class="greeting">
 *           <p>Hello, <span class="greeting__name"><slot></slot></span>!</p>
 *           <button id="wave-btn">👋 Wave</button>
 *         </div>
 *       </template>
 *       ${name}
 *     </demo-greeting>
 *   `;
 * }
 *
 * // Express route:
 * app.get('/', (req, res) => {
 *   res.send(`
 *     <!DOCTYPE html>
 *     <html>
 *       <body>
 *         ${renderGreeting('Nova')}
 *         <script type="module" src="/components.js"></script>
 *       </body>
 *     </html>
 *   `);
 * });
 *
 * User thấy "Hello, Nova!" NGAY khi HTML tải xong.
 * Button "Wave" hoạt động SAU khi JS tải xong (hydration).
 */

// ═══════════════════════════════════════════════════════════════════════
// PATTERN 3: getInnerHTML() — serialize Shadow DOM cho SSR
// ═══════════════════════════════════════════════════════════════════════

/**
 * ĐỌC LẠI SHADOW DOM THÀNH HTML STRING
 * ──────────────────────────────────────
 * element.getHTML({ serializableShadowRoots: true })
 *
 * Trả về HTML string CÓ CHỨA <template shadowrootmode="open">.
 * Phương pháp này cho phép bạn "chụp" trạng thái Shadow DOM
 * và gửi lại cho client như DSD.
 *
 * Ví dụ:
 *   const html = element.getHTML({ serializableShadowRoots: true });
 *   // → '<demo-greeting><template shadowrootmode="open">...</template></demo-greeting>'
 *
 * LƯU Ý: shadowRoot phải có serializable = true khi tạo:
 *   this.attachShadow({ mode: 'open', serializable: true });
 */

// ═══════════════════════════════════════════════════════════════════════
// TỔNG KẾT: KHI NÀO DÙNG DSD?
// ═══════════════════════════════════════════════════════════════════════
//
// ┌──────────────────────────────────────────────────────────────────────┐
// │ Dùng Declarative Shadow DOM khi:                                    │
// │ ✓ Content cần hiện NGAY (SEO, performance, no-JS fallback)          │
// │ ✓ Server-Side Rendering (Next.js, Nuxt, Astro...)                   │
// │ ✓ Static Site Generation                                            │
// │ ✓ Email templates (không có JS)                                     │
// │                                                                      │
// │ Dùng Imperative Shadow DOM (cách cũ) khi:                           │
// │ ✓ Single Page App (SPA) thuần client-side                           │
// │ ✓ Component không cần SSR                                           │
// │ ✓ Dynamic content tạo hoàn toàn bằng JS                            │
// └──────────────────────────────────────────────────────────────────────┘

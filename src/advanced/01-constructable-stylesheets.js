/**
 * ████████████████████████████████████████████████████████████████████████
 * ADVANCED PATTERN #1: CONSTRUCTABLE STYLESHEETS & adoptedStyleSheets
 * ████████████████████████████████████████████████████████████████████████
 *
 * ═══════════════════════════════════════════════════════════════════════
 * VẤN ĐỀ VỚI CÁCH CŨ (innerHTML + <style>)
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Trong base-component.js cũ, mỗi lần render, ta làm:
 *
 *   this.shadowRoot.innerHTML = `
 *     <style>${themeStyles}</style>     ← Parse CSS MỖI LẦN render
 *     <style>${componentStyles}</style> ← Parse CSS MỖI LẦN render
 *     ${template}
 *   `;
 *
 * Vấn đề:
 * 1. MỖI instance tạo bản copy CSS riêng → lãng phí bộ nhớ
 *    (100 buttons = 100 bản copy CSS giống hệt nhau)
 *
 * 2. Mỗi lần re-render = parse lại toàn bộ CSS → chậm
 *
 * 3. Flash of Unstyled Content (FOUC): khoảnh khắc element
 *    hiện ra CHƯA CÓ STYLE trước khi CSS được parse xong
 *
 * ═══════════════════════════════════════════════════════════════════════
 * GIẢI PHÁP: CONSTRUCTABLE STYLESHEETS
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Constructable Stylesheets cho phép:
 * 1. Tạo CSSStyleSheet object bằng constructor: new CSSStyleSheet()
 * 2. Set CSS content bằng: sheet.replaceSync(cssText)
 * 3. "Adopt" stylesheet vào Shadow Root: shadowRoot.adoptedStyleSheets = [sheet]
 *
 * Lợi ích:
 * ┌─────────────────────────────────────────────────────────────────┐
 * │ • CSS chỉ được parse 1 LẦN DUY NHẤT                          │
 * │ • Nhiều Shadow Roots DÙNG CHUNG 1 CSSStyleSheet object         │
 * │ • Không FOUC — adopt là synchronous và instant                 │
 * │ • Update stylesheet → TẤT CẢ instances tự động nhận thay đổi  │
 * │ • Tách biệt CSS khỏi HTML template → render nhanh hơn         │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * Browser support: Chrome 73+, Firefox 101+, Safari 16.4+, Edge 79+
 */

// ─────────────────────────────────────────────────
// BƯỚC 1: Tạo shared stylesheet (chỉ chạy 1 lần)
// ─────────────────────────────────────────────────

const sharedThemeSheet = new CSSStyleSheet();
sharedThemeSheet.replaceSync(`
  :host {
    --demo-color-primary: #6366f1;
    --demo-color-bg: #ffffff;
    --demo-radius: 8px;
    --demo-shadow: 0 2px 8px rgba(0,0,0,0.1);
    --demo-font: 'Inter', sans-serif;
  }
`);

const sharedResetSheet = new CSSStyleSheet();
sharedResetSheet.replaceSync(`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
`);

// ─────────────────────────────────────────────────
// BƯỚC 2: Component sử dụng adoptedStyleSheets
// ─────────────────────────────────────────────────

class DemoCardV2 extends HTMLElement {
  /**
   * STATIC STYLESHEET
   * -----------------
   * Tạo stylesheet ở cấp CLASS (static), không phải instance.
   * → Tất cả instances DÙNG CHUNG stylesheet này.
   *
   * So sánh:
   *   CŨ: 100 instances = 100 bản copy CSS (parsed 100 lần)
   *   MỚI: 100 instances = 1 stylesheet object (parsed 1 lần)
   */
  static _componentSheet = (() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      .card {
        font-family: var(--demo-font);
        background: var(--demo-bg, var(--demo-color-bg));
        border-radius: var(--demo-radius);
        box-shadow: var(--demo-shadow);
        padding: 1.5rem;
        transition: transform 0.2s ease;
      }
      .card:hover {
        transform: translateY(-2px);
      }
      .card__title {
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 0.5rem;
        color: var(--demo-color-primary);
      }
      .card__body {
        color: #64748b;
        line-height: 1.6;
      }
    `);
    return sheet;
  })();

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });

    /**
     * adoptedStyleSheets — "Nhận nuôi" stylesheet
     * ─────────────────────────────────────────────
     * Gán một MẢNG các CSSStyleSheet vào Shadow Root.
     *
     * Thứ tự trong mảng = thứ tự cascade:
     * [reset, theme, component] → component styles ưu tiên cao nhất
     *
     * QUAN TRỌNG: Đây là reference, KHÔNG phải copy!
     * Nếu bạn gọi sharedThemeSheet.replaceSync(...) sau này,
     * TẤT CẢ Shadow Roots đã adopt đều tự động nhận styles mới.
     */
    shadow.adoptedStyleSheets = [
      sharedResetSheet,      // Reset CSS — dùng chung
      sharedThemeSheet,      // Theme tokens — dùng chung
      DemoCardV2._componentSheet, // Component styles — dùng chung qua static
    ];

    shadow.innerHTML = `
      <div class="card">
        <div class="card__title"><slot name="title"></slot></div>
        <div class="card__body"><slot></slot></div>
      </div>
    `;
  }
}

customElements.define('demo-card-v2', DemoCardV2);

// ─────────────────────────────────────────────────
// BƯỚC 3: Dynamic theme switching
// ─────────────────────────────────────────────────

/**
 * LIVE THEME UPDATE
 * -----------------
 * Vì adoptedStyleSheets là reference, ta có thể update theme
 * cho TẤT CẢ components cùng lúc bằng 1 dòng code.
 *
 * Đây là lợi thế lớn so với cách cũ (phải set inline style
 * hoặc toggle class trên từng component).
 */
export function applyDarkTheme() {
  sharedThemeSheet.replaceSync(`
    :host {
      --demo-color-primary: #818cf8;
      --demo-color-bg: #1e293b;
      --demo-radius: 8px;
      --demo-shadow: 0 2px 8px rgba(0,0,0,0.4);
      --demo-font: 'Inter', sans-serif;
    }
  `);
}

export function applyLightTheme() {
  sharedThemeSheet.replaceSync(`
    :host {
      --demo-color-primary: #6366f1;
      --demo-color-bg: #ffffff;
      --demo-radius: 8px;
      --demo-shadow: 0 2px 8px rgba(0,0,0,0.1);
      --demo-font: 'Inter', sans-serif;
    }
  `);
}

// ─────────────────────────────────────────────────
// HELPER: Tạo stylesheet từ CSS text (reusable)
// ─────────────────────────────────────────────────

/**
 * Factory function tiện ích: tạo CSSStyleSheet từ string.
 * Dùng trong các component để viết CSS gọn hơn.
 *
 * Cách dùng:
 *   const myStyles = css`
 *     .container { display: flex; }
 *   `;
 *   shadow.adoptedStyleSheets = [myStyles];
 */
export function css(strings, ...values) {
  const cssText = strings.reduce((result, str, i) =>
    result + str + (values[i] ?? ''), ''
  );
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(cssText);
  return sheet;
}

// ═══════════════════════════════════════════════════════════════════════
// SO SÁNH BENCHMARK
// ═══════════════════════════════════════════════════════════════════════
//
// Với 500 component instances:
//
// ┌────────────────────────────┬──────────┬───────────────┐
// │ Phương pháp                │ Parse    │ Memory        │
// ├────────────────────────────┼──────────┼───────────────┤
// │ innerHTML + <style>        │ 500 lần  │ 500 bản CSS   │
// │ <template> + cloneNode     │ 500 lần  │ 500 bản CSS   │
// │ adoptedStyleSheets         │ 1 lần    │ 1 bản CSS     │
// └────────────────────────────┴──────────┴───────────────┘
//
// ═══════════════════════════════════════════════════════════════════════

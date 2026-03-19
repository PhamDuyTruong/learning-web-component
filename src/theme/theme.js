/**
 * ====================================================================
 * Theme System — Hệ thống Design Tokens bằng CSS Custom Properties
 * ====================================================================
 *
 * TẠI SAO DÙNG CSS CUSTOM PROPERTIES (CSS Variables)?
 * ----------------------------------------------------
 * CSS Custom Properties có một đặc tính đặc biệt: chúng CÓ THỂ xuyên qua
 * Shadow DOM boundary! Đây là cách DUY NHẤT để style từ bên ngoài
 * ảnh hưởng vào bên trong Shadow DOM (ngoài ::part và :host).
 *
 * Điều này làm CSS Custom Properties trở thành công cụ HOÀN HẢO
 * cho theming trong Web Components.
 *
 * DESIGN TOKENS
 * -------------
 * Design tokens là các giá trị thiết kế được đặt tên có ý nghĩa:
 * - Thay vì dùng #1976d2, ta dùng --nova-color-primary
 * - Thay vì dùng 8px, ta dùng --nova-spacing-sm
 *
 * Lợi ích:
 * 1. Thống nhất giao diện toàn bộ library
 * 2. Dễ dàng đổi theme (dark mode, custom brand...)
 * 3. Developer chỉ cần nhớ tên token, không cần nhớ giá trị cụ thể
 */

export const themeStyles = `
  :host {
    /* ===========================
     * COLOR PALETTE
     * ===========================
     * Hệ màu chính dựa trên Material Design color system.
     * Mỗi màu có 3 cấp: main, light, dark
     */

    /* Primary — màu chủ đạo của ứng dụng */
    --nova-color-primary: #6366f1;
    --nova-color-primary-light: #818cf8;
    --nova-color-primary-dark: #4f46e5;
    --nova-color-primary-contrast: #ffffff;

    /* Secondary — màu phụ, dùng cho accent */
    --nova-color-secondary: #8b5cf6;
    --nova-color-secondary-light: #a78bfa;
    --nova-color-secondary-dark: #7c3aed;
    --nova-color-secondary-contrast: #ffffff;

    /* Success / Warning / Danger — semantic colors */
    --nova-color-success: #10b981;
    --nova-color-success-light: #34d399;
    --nova-color-success-dark: #059669;

    --nova-color-warning: #f59e0b;
    --nova-color-warning-light: #fbbf24;
    --nova-color-warning-dark: #d97706;

    --nova-color-danger: #ef4444;
    --nova-color-danger-light: #f87171;
    --nova-color-danger-dark: #dc2626;

    /* Neutral — cho text, borders, backgrounds */
    --nova-color-text-primary: #1e293b;
    --nova-color-text-secondary: #64748b;
    --nova-color-text-disabled: #94a3b8;
    --nova-color-text-inverse: #ffffff;

    --nova-color-bg-primary: #ffffff;
    --nova-color-bg-secondary: #f8fafc;
    --nova-color-bg-tertiary: #f1f5f9;
    --nova-color-bg-hover: rgba(99, 102, 241, 0.04);

    --nova-color-border: #e2e8f0;
    --nova-color-border-focus: #6366f1;
    --nova-color-divider: #e2e8f0;

    /* ===========================
     * TYPOGRAPHY
     * ===========================
     * Font stack và scale theo modular scale (ratio ~1.25)
     */
    --nova-font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    --nova-font-family-mono: 'Fira Code', 'Cascadia Code', monospace;

    --nova-font-size-xs: 0.75rem;    /* 12px */
    --nova-font-size-sm: 0.875rem;   /* 14px */
    --nova-font-size-md: 1rem;       /* 16px — base */
    --nova-font-size-lg: 1.125rem;   /* 18px */
    --nova-font-size-xl: 1.25rem;    /* 20px */
    --nova-font-size-2xl: 1.5rem;    /* 24px */
    --nova-font-size-3xl: 1.875rem;  /* 30px */

    --nova-font-weight-normal: 400;
    --nova-font-weight-medium: 500;
    --nova-font-weight-semibold: 600;
    --nova-font-weight-bold: 700;

    --nova-line-height-tight: 1.25;
    --nova-line-height-normal: 1.5;
    --nova-line-height-relaxed: 1.75;

    /* ===========================
     * SPACING
     * ===========================
     * Spacing scale theo bội số của 4px (4px grid system)
     */
    --nova-spacing-xs: 0.25rem;  /* 4px */
    --nova-spacing-sm: 0.5rem;   /* 8px */
    --nova-spacing-md: 0.75rem;  /* 12px */
    --nova-spacing-lg: 1rem;     /* 16px */
    --nova-spacing-xl: 1.5rem;   /* 24px */
    --nova-spacing-2xl: 2rem;    /* 32px */
    --nova-spacing-3xl: 3rem;    /* 48px */

    /* ===========================
     * BORDER RADIUS
     * =========================== */
    --nova-radius-sm: 0.375rem;  /* 6px */
    --nova-radius-md: 0.5rem;    /* 8px */
    --nova-radius-lg: 0.75rem;   /* 12px */
    --nova-radius-xl: 1rem;      /* 16px */
    --nova-radius-full: 9999px;  /* pill shape */

    /* ===========================
     * SHADOWS
     * ===========================
     * Layered shadows cho chiều sâu tự nhiên
     */
    --nova-shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
    --nova-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
    --nova-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --nova-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    --nova-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);

    /* ===========================
     * TRANSITIONS
     * ===========================
     * Durations và easing functions thống nhất
     */
    --nova-transition-fast: 150ms ease;
    --nova-transition-normal: 250ms ease;
    --nova-transition-slow: 350ms ease;
    --nova-transition-bounce: 500ms cubic-bezier(0.68, -0.55, 0.265, 1.55);

    /* ===========================
     * Z-INDEX SCALE
     * ===========================
     * Quản lý z-index tập trung tránh "z-index war"
     */
    --nova-z-dropdown: 100;
    --nova-z-sticky: 200;
    --nova-z-modal-backdrop: 300;
    --nova-z-modal: 400;
    --nova-z-popover: 500;
    --nova-z-tooltip: 600;
    --nova-z-toast: 700;
  }
`;

/**
 * DARK THEME
 * ----------
 * Để đổi theme, chỉ cần override CSS custom properties ở :host.
 * Component bên trong tự động nhận giá trị mới mà KHÔNG cần sửa code.
 */
export const darkThemeOverrides = `
  :host {
    --nova-color-text-primary: #f1f5f9;
    --nova-color-text-secondary: #94a3b8;
    --nova-color-text-disabled: #475569;

    --nova-color-bg-primary: #0f172a;
    --nova-color-bg-secondary: #1e293b;
    --nova-color-bg-tertiary: #334155;
    --nova-color-bg-hover: rgba(99, 102, 241, 0.1);

    --nova-color-border: #334155;
    --nova-color-border-focus: #818cf8;
    --nova-color-divider: #334155;

    --nova-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
    --nova-shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
    --nova-shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
  }
`;

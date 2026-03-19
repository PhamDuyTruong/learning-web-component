# ✦ Nova UI — Web Components Library

Bộ UI Library hiện đại được xây dựng hoàn toàn bằng **Web Components** thuần (Vanilla) — không framework, không dependencies. Được thiết kế cho mục đích **học tập các khái niệm Web Components**.

## Cấu trúc Project

```
Web components/
├── index.html                    # Trang demo showcase
├── package.json
├── src/
│   ├── index.js                  # Entry point — import tất cả components
│   ├── core/
│   │   └── base-component.js     # Lớp cơ sở (Base Class)
│   ├── theme/
│   │   └── theme.js              # Design tokens (CSS Custom Properties)
│   └── components/
│       ├── nova-button.js        # Button — slots, ripple effect
│       ├── nova-input.js         # Input — two-way binding, validation
│       ├── nova-card.js          # Card — named slots, ::slotted()
│       ├── nova-modal.js         # Modal — property/attribute sync
│       ├── nova-toast.js         # Toast — imperative API, singleton
│       ├── nova-tabs.js          # Tabs — compound components
│       ├── nova-badge.js         # Badge — simple stateless component
│       ├── nova-avatar.js        # Avatar — fallback chain
│       ├── nova-tooltip.js       # Tooltip — CSS positioning
│       ├── nova-switch.js        # Switch — boolean attrs, ARIA
│       ├── nova-progress.js      # Progress — CSS animations
│       ├── nova-spinner.js       # Spinner — loading indicator
│       └── nova-divider.js       # Divider — separator
├── docs/
│   └── REACT-INTEGRATION.md      # Tích hợp Nova UI vào React
├── examples/
│   └── react-vite/               # Ví dụ React + Vite
└── demo/                         # (Reserved for future examples)
```

## Tích hợp React

Nova UI dùng được trong **React** (Vite, CRA, Next.js…) với nhiều cách: direct tag, ref + useEffect, wrapper components, custom hook. Chi tiết: **[docs/REACT-INTEGRATION.md](docs/REACT-INTEGRATION.md)**.

Chạy ví dụ React + Vite:

```bash
cd examples/react-vite && npm install && npm run dev
```

## Chạy Demo

```bash
# Cách 1: dùng npx serve
npx serve . --port 3000

# Cách 2: dùng VS Code Live Server extension

# Cách 3: dùng Python
python3 -m http.server 3000
```

Mở trình duyệt tại `http://localhost:3000`

## Các khái niệm Web Components được minh hoạ

| Khái niệm | File minh hoạ | Giải thích |
|---|---|---|
| Custom Elements | `base-component.js` | `class extends HTMLElement` + `customElements.define()` |
| Shadow DOM | `base-component.js` | `attachShadow({ mode: 'open' })` — encapsulation |
| `<slot>` & Named Slots | `nova-card.js` | Truyền content vào Shadow DOM |
| `::slotted()` | `nova-card.js` | Style cho slotted content |
| `:host` selector | `nova-button.js` | Style cho chính custom element |
| `:host([attr])` | `nova-button.js` | Style theo attribute |
| CSS Custom Properties | `theme.js` | Xuyên Shadow DOM — theming |
| `observedAttributes` | Tất cả components | Reactive attributes |
| `attributeChangedCallback` | Tất cả components | Phản ứng khi attribute thay đổi |
| `connectedCallback` | `base-component.js` | Element được thêm vào DOM |
| `disconnectedCallback` | `nova-modal.js` | Element bị xoá khỏi DOM |
| Property vs Attribute | `nova-modal.js` | Đồng bộ boolean property ↔ attribute |
| Custom Events | `nova-input.js` | `CustomEvent` + `bubbles` + `composed` |
| Compound Components | `nova-tabs.js` | Parent-child element communication |
| Imperative API | `nova-toast.js` | Tạo component bằng JS (dynamic) |
| Focus management | `nova-modal.js` | Focus trapping, keyboard handling |
| ARIA attributes | `nova-switch.js` | Accessibility cho custom controls |

## Danh sách Components

### nova-button
```html
<nova-button variant="primary" size="lg" loading>Click me</nova-button>
```
Variants: `primary`, `secondary`, `success`, `danger`, `warning`, `outline`, `ghost`, `link`

### nova-input
```html
<nova-input label="Email" placeholder="you@example.com" prefix-icon="✉" clearable></nova-input>
```

### nova-card
```html
<nova-card variant="elevated" hoverable>
  <span slot="header">Title</span>
  <p>Content</p>
  <div slot="footer">Footer</div>
</nova-card>
```

### nova-modal
```html
<nova-modal id="modal" size="md">
  <span slot="title">Title</span>
  <p>Content</p>
</nova-modal>
<script>
  document.getElementById('modal').show();
</script>
```

### nova-toast (Imperative API)
```javascript
NovaToast.success('Saved!', { title: 'Success', duration: 4000 });
NovaToast.danger('Error occurred');
```

### nova-tabs + nova-tab
```html
<nova-tabs variant="pills" active="0">
  <nova-tab label="Tab 1" icon="📊"><p>Content</p></nova-tab>
  <nova-tab label="Tab 2"><p>Content</p></nova-tab>
</nova-tabs>
```

### nova-badge
```html
<nova-badge variant="success" dot pill>Online</nova-badge>
```

### nova-avatar
```html
<nova-avatar name="John Doe" size="lg" status="online"></nova-avatar>
```

### nova-switch
```html
<nova-switch label="Dark mode" variant="primary" checked></nova-switch>
```

### nova-progress
```html
<nova-progress value="75" variant="success" show-label striped animated></nova-progress>
```

### nova-tooltip
```html
<nova-tooltip text="Helpful tip" position="top">
  <nova-button>Hover me</nova-button>
</nova-tooltip>
```

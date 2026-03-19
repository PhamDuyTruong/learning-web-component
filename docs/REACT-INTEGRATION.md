# Tích hợp Nova UI (Web Components) vào React + Vite

Tài liệu này liệt kê **các cách** để sử dụng Nova UI — một thư viện Web Components — trong dự án React (Vite). Mỗi cách phù hợp với phiên bản React và nhu cầu khác nhau.

---

## Tổng quan các cách tích hợp

| # | Cách | React 18 | React 19 | Độ phức tạp | Ghi chú |
|---|------|-----------|----------|--------------|---------|
| 1 | **Direct usage** — Dùng tag trực tiếp trong JSX | ⚠️ Hạn chế | ✅ Tốt | Thấp | React 19 hỗ trợ props/events tốt hơn |
| 2 | **Ref + useEffect** — Set property/listener thủ công | ✅ | ✅ | Trung bình | Luôn hoạt động, dùng khi cần object/function |
| 3 | **Wrapper components** — Component React bọc custom element | ✅ | ✅ | Trung bình | TypeScript + autocomplete tốt |
| 4 | **Custom hook** — Hook tái sử dụng cho ref + events | ✅ | ✅ | Trung bình | Giảm lặp code |
| 5 | **Declare custom elements** — Khai báo với React | ✅ | ✅ | Thấp | Tránh warning "unknown DOM property" |
| 6 | **Build Nova UI thành npm package** — Consume như dependency | ✅ | ✅ | Cao (một lần) | Dùng cho nhiều app |

---

## Chuẩn bị: Cấu hình Vite để dùng Nova UI

Nova UI là **ES modules** thuần, không cần build. Trong React (Vite) có hai hướng:

### Cách A: Nova UI nằm trong cùng monorepo (ví dụ: `examples/react-vite`)

Trong `vite.config.js`:

```js
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Trỏ đến thư mục gốc Nova UI (từ examples/react-vite)
      'nova-ui': path.resolve(__dirname, '../../src/index.js'),
    },
  },
  // Web Components thường không cần transform
  optimizeDeps: {
    exclude: ['nova-ui'],
  },
});
```

Trong React, chỉ cần import một lần (thường ở `main.jsx` hoặc `App.jsx`):

```js
import 'nova-ui'; // Đăng ký tất cả custom elements
```

Sau đó dùng `<nova-button>`, `<nova-card>`, v.v. trong JSX.

### Cách B: Nova UI được build thành package (npm hoặc file local)

Nếu bạn build Nova UI thành một package (ví dụ `dist/nova-ui.js`):

```bash
npm install ../path-to-nova-ui
# hoặc
pnpm add file:../path-to-nova-ui
```

Trong code:

```js
import 'nova-ui'; // hoặc 'nova-ui/dist/nova-ui.js'
```

Không cần alias; Vite sẽ resolve theo `node_modules`.

---

## Cách 1: Direct usage — Dùng trực tiếp trong JSX

**Ý tưởng:** Import Nova UI một lần, sau đó dùng đúng tên tag trong JSX như một element lạ (custom element).

### Bước 1: Khai báo custom elements với React (tránh warning)

React không biết `nova-button`, `nova-card`... nên sẽ cảnh báo kiểu "unknown DOM property". Để React coi chúng là custom elements, thêm file:

**`src/customElements.js`** (hoặc `src/react-app-env.d.ts` nếu dùng TypeScript):

```js
// Nếu dùng TypeScript: mở rộng JSX namespace
// Trong React 18/19, có thể dùng như sau để "declare" custom elements:

const NovaElements = [
  'nova-button', 'nova-input', 'nova-card', 'nova-modal',
  'nova-tabs', 'nova-tab', 'nova-badge', 'nova-avatar',
  'nova-tooltip', 'nova-switch', 'nova-progress', 'nova-spinner',
  'nova-divider', 'nova-toast-item', 'nova-toast-container',
];

// React 19: dùng trong root hoặc trước khi render
if (typeof customElements !== 'undefined') {
  NovaElements.forEach(name => {
    if (!customElements.get(name)) {
      customElements.define(name, class extends HTMLElement {});
    }
  });
}
```

Cách đơn giản hơn: **chỉ cần import Nova UI trước khi render**. Khi `import 'nova-ui'` chạy, `customElements.define()` đã được gọi, nên React sẽ gặp element đã được định nghĩa. Vấn đề còn lại là **type** (TypeScript) và **cảnh báo** (React coi prop như attribute).

### Bước 2: Dùng trong component

```jsx
// App.jsx
import 'nova-ui';

function App() {
  return (
    <div>
      <nova-button variant="primary" size="lg">
        Click me
      </nova-button>
      <nova-card variant="outlined">
        <span slot="header">Title</span>
        <p>Content</p>
      </nova-card>
    </div>
  );
}
```

### Hạn chế theo phiên bản React

- **React 18:**  
  - Props được React set dưới dạng **attributes**.  
  - Mọi thứ đều thành string (ví dụ `variant="primary"` ổn, nhưng `config={{ a: 1 }}` thành `config="[object Object]"`).  
  - Event kiểu `onNovaChange` không tự động gắn; cần **Cách 2** (ref + useEffect) hoặc wrapper.

- **React 19:**  
  - Props trùng **property** của custom element được gán đúng kiểu (property).  
  - Event có thể dùng dạng `onNovaChange` (React map sang custom event).  
  - Direct usage ít hạn chế hơn, có thể dùng nhiều trường hợp trực tiếp.

---

## Cách 2: Ref + useEffect — Set property và event thủ công

Dùng khi cần truyền **object/array/function** hoặc lắng nghe **custom events** (đặc biệt với React 18).

```jsx
import { useRef, useEffect } from 'react';
import 'nova-ui';

function MyForm() {
  const inputRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;

    // Set property (object, function...) — không thể qua attribute
    el.value = 'Initial value';

    const handleChange = (e) => {
      console.log('Value:', e.detail?.value);
    };

    el.addEventListener('nova-change', handleChange);
    return () => el.removeEventListener('nova-change', handleChange);
  }, []);

  const openModal = () => {
    modalRef.current?.show?.(); // Gọi method trên custom element
  };

  return (
    <>
      <nova-input ref={inputRef} label="Username" />
      <nova-button onClick={openModal}>Open Modal</nova-button>
      <nova-modal ref={modalRef}>
        <span slot="title">Modal</span>
        <p>Content</p>
      </nova-modal>
    </>
  );
}
```

- **Ưu điểm:** Hoạt động trên mọi React (18/19), kiểm soát đầy đủ property và event.  
- **Nhược điểm:** Nhiều boilerplate, dễ quên cleanup listener.

---

## Cách 3: Wrapper components — Component React bọc custom element

Tạo một component React nhận props “React-style” và forward xuống custom element (attributes + ref + event).

```jsx
// wrappers/NovaButton.jsx
import { forwardRef, useImperativeHandle, useRef } from 'react';
import 'nova-ui';

export const NovaButton = forwardRef((props, ref) => {
  const elRef = useRef(null);
  useImperativeHandle(ref, () => elRef.current, []);

  const { children, onClick, onNovaClick, ...rest } = props;

  return (
    <nova-button
      ref={elRef}
      {...rest}
      onClick={onClick}
      ref={(el) => {
        elRef.current = el;
        if (el && onNovaClick) {
          el.addEventListener('click', onNovaClick);
        }
      }}
    >
      {children}
    </nova-button>
  );
});
```

Hoặc đơn giản hơn, chỉ forward props (events dùng ref trong parent nếu cần):

```jsx
// wrappers/NovaButton.jsx
export function NovaButton({ children, ...props }) {
  return <nova-button {...props}>{children}</nova-button>;
}
```

Dùng trong app:

```jsx
<NovaButton variant="primary" size="lg">
  Save
</NovaButton>
```

- **Ưu điểm:** API quen thuộc với React, dễ thêm TypeScript, có thể chuẩn hóa tên event (vd. `onChange` → `nova-change`).  
- **Nhược điểm:** Phải viết wrapper cho từng component cần dùng.

---

## Cách 4: Custom hook — Gắn ref + event một chỗ

Giảm lặp code khi dùng ref + event ở nhiều component.

```jsx
// hooks/useNovaElement.js
import { useRef, useEffect } from 'react';

export function useNovaElement(eventMap = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const listeners = Object.entries(eventMap).map(([eventName, handler]) => {
      el.addEventListener(eventName, handler);
      return () => el.removeEventListener(eventName, handler);
    });

    return () => listeners.forEach((cleanup) => cleanup());
  }, [eventMap]);

  return ref;
}

// Sử dụng
function MyComponent() {
  const inputRef = useNovaElement({
    'nova-input': (e) => console.log(e.detail),
    'nova-change': (e) => setValue(e.detail.value),
  });

  return <nova-input ref={inputRef} label="Email" />;
}
```

Có thể kết hợp với Cách 2 (ref + useEffect) hoặc Cách 3 (wrapper dùng hook bên trong).

---

## Cách 5: Khai báo custom elements (TypeScript) — Tránh lỗi type và warning

Để TypeScript không báo lỗi và React không cảnh báo DOM property, khai báo các tag như custom elements.

**`src/react-app-env.d.ts`** (hoặc `global.d.ts`):

```ts
/// <reference types="react" />
/// <reference types="react-dom" />

declare namespace JSX {
  interface IntrinsicElements {
    'nova-button': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        variant?: string;
        size?: string;
        disabled?: boolean;
        loading?: boolean;
        block?: boolean;
        'icon-left'?: string;
        'icon-right'?: string;
      },
      HTMLElement
    >;
    'nova-input': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        label?: string;
        placeholder?: string;
        value?: string;
        type?: string;
        variant?: string;
        error?: string;
        helper?: string;
        clearable?: boolean;
      },
      HTMLElement
    >;
    'nova-card': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        variant?: string;
        hoverable?: boolean;
        clickable?: boolean;
      },
      HTMLElement
    >;
    'nova-modal': React.DetailedHTMLProps<
      React.HTMLAttributes<HTMLElement> & {
        size?: string;
        open?: boolean;
      },
      HTMLElement
    >;
    // ... thêm các component khác tương tự
  }
}
```

Sau khi khai báo, bạn có thể dùng `<nova-button variant="primary">` mà không lỗi type; vẫn nên kết hợp Cách 1 hoặc 2 tùy React 18/19.

---

## Cách 6: Build Nova UI thành package — Dùng như dependency

Để nhiều app (React, Vue, Angular) dùng chung một bản build:

1. **Cấu hình build** (trong repo Nova UI), ví dụ Vite library mode:

```js
// vite.config.js (trong project Nova UI)
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.js',
      name: 'NovaUI',
      fileName: 'nova-ui',
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
```

2. **Build:** `npm run build` → ra `dist/nova-ui.js`.

3. **Trong app React (Vite):**  
   - Copy `dist/nova-ui.js` vào app hoặc publish npm.  
   - `import 'nova-ui'` (hoặc đường dẫn tương đối đến `nova-ui.js`).  
   - Không cần alias nếu cài qua npm.

Cách consume trong React vẫn là một trong các cách 1–5 ở trên; chỉ khác nguồn import (từ package thay vì từ `../../src`).

---

## So sánh nhanh

| Nhu cầu | Nên dùng |
|--------|----------|
| Demo nhanh, ít logic | Cách 1 (Direct) + Cách 5 (declare) |
| Truyền object/function, custom event | Cách 2 (Ref + useEffect) |
| API React thuần, TypeScript tốt | Cách 3 (Wrapper) |
| Nhiều component dùng ref + event giống nhau | Cách 4 (Hook) |
| Nhiều app, nhiều framework | Cách 6 (Build package) |

---

## Lưu ý chung

1. **Import Nova UI trước khi render:** Đặt `import 'nova-ui'` ở entry (`main.jsx`) hoặc layout gốc để mọi custom element đã được đăng ký.
2. **Custom events:** Tên event Nova UI dùng dạng `nova-change`, `nova-input`. Trong React 19 có thể thử `onNovaChange`; React 18 nên dùng ref + `addEventListener`.
3. **Slots:** Nội dung con (vd. `children`) và `slot="header"` phải đặt đúng trong JSX; React render thành DOM con của custom element, custom element sẽ distribute vào `<slot>`.
4. **Toast / API không phải component:** `NovaToast.show()` vẫn gọi trực tiếp từ code (sau khi đã `import 'nova-ui'` và export từ Nova UI).

Bạn có thể kết hợp nhiều cách: ví dụ Direct (1) + Declare (5) cho phần lớn UI, Ref + useEffect (2) hoặc Wrapper (3) cho vài component cần property/event phức tạp.

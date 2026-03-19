# Nova UI + React (Vite)

Ví dụ tích hợp **Nova UI** (Web Components) vào dự án **React** dùng **Vite**.

## Cách chạy

```bash
# Từ thư mục gốc Web components
cd "Web components"

# Cài dependency cho example
cd examples/react-vite && npm install

# Chạy dev server
npm run dev
```

Mở URL in ra (thường `http://localhost:5173`).

## Cấu hình Vite

Nova UI được trỏ qua **alias** trong `vite.config.js`:

```js
resolve: {
  alias: {
    'nova-ui': path.resolve(__dirname, '../../src/index.js'),
  },
},
```

Nhờ đó `import 'nova-ui'` và `import { NovaToast } from 'nova-ui'` resolve đúng về source Nova UI.

## Các cách tích hợp trong demo

1. **Direct** — Dùng `<nova-button>`, `<nova-card>`, … trực tiếp trong JSX.
2. **Wrapper** — Component React `<NovaButton>` bọc `<nova-button>`.
3. **Ref + useEffect** — `modalRef.current.show()`, gắn event listener thủ công.
4. **useNovaEvents** — Hook gắn custom events lên element qua ref.

Chi tiết từng cách: **[docs/REACT-INTEGRATION.md](../../docs/REACT-INTEGRATION.md)**.

## Build

```bash
npm run build
npm run preview  # xem bản build
```

import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Nova UI: trỏ đến thư mục gốc Web Components (từ examples/react-vite)
      'nova-ui': path.resolve(__dirname, '../../src/index.js'),
    },
  },
  optimizeDeps: {
    exclude: ['nova-ui'],
  },
});

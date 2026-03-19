/**
 * Entry: Import Nova UI MỘT LẦN để đăng ký tất cả custom elements.
 * Phải chạy trước khi React render bất kỳ <nova-*> nào.
 */
import 'nova-ui';

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

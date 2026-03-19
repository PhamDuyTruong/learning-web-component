/**
 * ====================================================================
 * Nova UI — Entry Point
 * ====================================================================
 *
 * File này import TẤT CẢ components của library.
 * Khi import file này, tất cả custom elements sẽ được đăng ký
 * và sẵn sàng sử dụng trong HTML.
 *
 * CÁCH IMPORT:
 * <script type="module" src="./src/index.js"></script>
 *
 * Sau khi import, bạn có thể dùng ngay:
 * <nova-button variant="primary">Click me</nova-button>
 *
 * CÁCH HOẠT ĐỘNG:
 * ---------------
 * Mỗi file component gọi customElements.define() ở cuối file.
 * Khi import file, define() tự động chạy và đăng ký element.
 * Trình duyệt sẽ "upgrade" bất kỳ <nova-xxx> tag nào trên page
 * thành instance của class tương ứng.
 */

// Core
export { NovaBaseComponent } from './core/base-component.js';

// Theme
export { themeStyles, darkThemeOverrides } from './theme/theme.js';

// Components
import './components/nova-button.js';
import './components/nova-input.js';
import './components/nova-card.js';
import './components/nova-modal.js';
import './components/nova-toast.js';
import './components/nova-tabs.js';
import './components/nova-badge.js';
import './components/nova-avatar.js';
import './components/nova-tooltip.js';
import './components/nova-switch.js';
import './components/nova-progress.js';
import './components/nova-spinner.js';
import './components/nova-divider.js';

export { NovaToast } from './components/nova-toast.js';

/**
 * ====================================================================
 * NovaAvatar — Component ảnh đại diện
 * ====================================================================
 *
 * CÁCH SỬ DỤNG:
 * <nova-avatar src="photo.jpg" alt="John Doe"></nova-avatar>
 * <nova-avatar name="John Doe" size="lg"></nova-avatar>
 * <nova-avatar name="AB" variant="square"></nova-avatar>
 *
 * Nếu không có src, sẽ hiện initials từ `name`.
 * Nếu không có cả src lẫn name, hiện icon user mặc định.
 *
 * ATTRIBUTES:
 * - src: URL ảnh
 * - alt: alt text
 * - name: tên (lấy initials)
 * - size: "xs" | "sm" | "md" | "lg" | "xl"
 * - variant: "circle" | "square" | "rounded"
 * - status: "online" | "offline" | "busy" | "away"
 *
 * KHÁI NIỆM:
 * -----------
 * Xử lý fallback gracefully: image → initials → default icon
 */

import { NovaBaseComponent } from '../core/base-component.js';

export class NovaAvatar extends NovaBaseComponent {
  static get observedAttributes() {
    return ['src', 'alt', 'name', 'size', 'variant', 'status'];
  }

  get size() { return this.getAttribute('size') || 'md'; }
  get variant() { return this.getAttribute('variant') || 'circle'; }

  _getInitials(name) {
    if (!name) return '';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  _getColorFromName(name) {
    if (!name) return 'var(--nova-color-primary)';
    const colors = [
      '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
      '#f59e0b', '#10b981', '#06b6d4', '#3b82f6',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  styles() {
    return `
      :host {
        display: inline-flex;
        position: relative;
        flex-shrink: 0;
      }

      .avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        font-family: var(--nova-font-family);
        font-weight: var(--nova-font-weight-semibold);
        color: white;
        user-select: none;
      }

      /* Sizes */
      .avatar--xs { width: 24px; height: 24px; font-size: 0.6rem; }
      .avatar--sm { width: 32px; height: 32px; font-size: 0.75rem; }
      .avatar--md { width: 40px; height: 40px; font-size: 0.875rem; }
      .avatar--lg { width: 56px; height: 56px; font-size: 1.125rem; }
      .avatar--xl { width: 72px; height: 72px; font-size: 1.5rem; }

      /* Shapes */
      .avatar--circle { border-radius: 50%; }
      .avatar--square { border-radius: var(--nova-radius-sm); }
      .avatar--rounded { border-radius: var(--nova-radius-lg); }

      .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .avatar__fallback {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
      }

      /* Status indicator */
      .avatar__status {
        position: absolute;
        border: 2px solid var(--nova-color-bg-primary);
        border-radius: 50%;
      }

      .avatar--xs .avatar__status,
      .avatar--sm .avatar__status {
        width: 8px; height: 8px; bottom: -1px; right: -1px;
      }
      .avatar--md .avatar__status {
        width: 10px; height: 10px; bottom: 0; right: 0;
      }
      .avatar--lg .avatar__status,
      .avatar--xl .avatar__status {
        width: 14px; height: 14px; bottom: 1px; right: 1px;
      }

      .avatar__status--online { background: var(--nova-color-success); }
      .avatar__status--offline { background: var(--nova-color-text-disabled); }
      .avatar__status--busy { background: var(--nova-color-danger); }
      .avatar__status--away { background: var(--nova-color-warning); }
    `;
  }

  render() {
    const src = this.getAttribute('src');
    const alt = this.getAttribute('alt') || '';
    const name = this.getAttribute('name');
    const status = this.getAttribute('status');
    const color = this._getColorFromName(name);

    let content;
    if (src) {
      content = `<img src="${src}" alt="${alt}" />`;
    } else if (name) {
      content = `<span class="avatar__fallback">${this._getInitials(name)}</span>`;
    } else {
      content = `<span class="avatar__fallback">
        <svg width="60%" height="60%" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
      </span>`;
    }

    const bgStyle = !src ? `background: ${color}` : `background: var(--nova-color-bg-tertiary)`;

    return `
      <div class="avatar avatar--${this.size} avatar--${this.variant}" style="${bgStyle}" part="avatar">
        ${content}
      </div>
      ${status ? `<span class="avatar__status avatar__status--${status}"></span>` : ''}
    `;
  }
}

customElements.define('nova-avatar', NovaAvatar);

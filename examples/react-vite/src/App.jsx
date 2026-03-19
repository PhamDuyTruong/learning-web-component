import { useState, useRef, useEffect } from 'react';
import { NovaToast } from 'nova-ui';
import { NovaButton } from './wrappers/NovaButton';
import { useNovaEvents } from './hooks/useNovaEvents';

/**
 * Demo: 4 cách tích hợp Nova UI vào React
 *
 * 1. Direct — dùng <nova-*> trực tiếp trong JSX
 * 2. Wrapper — dùng component React bọc <nova-button>
 * 3. Ref + useEffect — set property + event listener thủ công
 * 4. Custom hook — useNovaEvents cho events
 */
function App() {
  const [inputValue, setInputValue] = useState('');
  const [switchChecked, setSwitchChecked] = useState(false);
  const modalRef = useRef(null);
  const switchRef = useRef(null);

  // Cách 4: Hook cho events
  const inputRef = useNovaEvents({
    'nova-input': (e) => setInputValue(e.detail?.value ?? ''),
    'nova-change': (e) => console.log('nova-change', e.detail),
  });

  // Ref + useEffect: lắng nghe nova-change trên switch (chỉ 1 lần)
  useEffect(() => {
    const el = switchRef.current;
    if (!el) return;
    const handler = (e) => setSwitchChecked(e.detail?.checked ?? false);
    el.addEventListener('nova-change', handler);
    return () => el.removeEventListener('nova-change', handler);
  }, []);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Nova UI + React (Vite)</h1>
        <p style={styles.subtitle}>
          Các cách tích hợp Web Components vào React — xem <code>docs/REACT-INTEGRATION.md</code>
        </p>
      </header>

      <main style={styles.main}>
        {/* ─── Cách 1: Direct usage ─── */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Direct usage</h2>
          <p style={styles.note}>
            Dùng tag <code>&lt;nova-*&gt;</code> trực tiếp. Attributes đơn giản hoạt động tốt.
          </p>
          <div style={styles.row}>
            <nova-button variant="primary">Primary</nova-button>
            <nova-button variant="outline">Outline</nova-button>
            <nova-button variant="ghost" size="sm">Ghost SM</nova-button>
          </div>
          <nova-card variant="outlined" style={{ marginTop: 16 }}>
            <span slot="header">Card (Direct)</span>
            <span slot="subtitle">Slots hoạt động bình thường</span>
            <p>Content từ React children được đưa vào default slot.</p>
            <div slot="footer">
              <nova-button variant="primary" size="sm">Action</nova-button>
            </div>
          </nova-card>
        </section>

        {/* ─── Cách 2: Wrapper component ─── */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>2. Wrapper component</h2>
          <p style={styles.note}>
            <code>NovaButton</code> là component React bọc <code>&lt;nova-button&gt;</code>.
          </p>
          <div style={styles.row}>
            <NovaButton variant="secondary" size="lg">
              Wrapped Button
            </NovaButton>
          </div>
        </section>

        {/* ─── Cách 3 + 4: Ref + Hook (Input + Modal) ─── */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>3 & 4. Ref + useNovaEvents</h2>
          <p style={styles.note}>
            Ref để gọi method (modal.show()). Hook <code>useNovaEvents</code> để lắng nghe custom events.
          </p>
          <div style={styles.column}>
            <nova-input
              ref={inputRef}
              label="Controlled by React"
              placeholder="Type here..."
            />
            <p style={styles.small}>Value in React state: <strong>{inputValue || '(empty)'}</strong></p>

            <nova-switch label="Switch" ref={switchRef} />
            <p style={styles.small}>Switch state in React: <strong>{switchChecked ? 'on' : 'off'}</strong></p>

            <div style={styles.row}>
              <nova-button
                variant="primary"
                onClick={() => modalRef.current?.show?.()}
              >
                Open Modal (ref.show())
              </nova-button>
            </div>
          </div>

          <nova-modal ref={modalRef} size="md">
            <span slot="title">Modal from React</span>
            <p>Modal này được mở bằng <code>modalRef.current.show()</code> từ React.</p>
            <div slot="footer">
              <nova-button variant="ghost" onClick={() => modalRef.current?.hide?.()}>
                Close
              </nova-button>
              <nova-button variant="primary">Confirm</nova-button>
            </div>
          </nova-modal>
        </section>

        {/* Toast (imperative API) ─── */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Toast (Imperative API)</h2>
          <p style={styles.note}>
            NovaToast không phải component — gọi trực tiếp từ code.
          </p>
          <div style={styles.row}>
            <nova-button
              variant="success"
              onClick={() => NovaToast.success('Saved from React!', { title: 'Success' })}
            >
              Show Toast
            </nova-button>
          </div>
        </section>

        {/* Tabs ─── */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Tabs (Direct)</h2>
          <nova-tabs variant="pills" active="0">
            <nova-tab label="Tab 1" icon="📄">
              <p>Content 1 — React có thể render bất kỳ nội dung nào trong slot.</p>
            </nova-tab>
            <nova-tab label="Tab 2" icon="⚙️">
              <p>Content 2</p>
            </nova-tab>
            <nova-tab label="Tab 3">
              <p>Content 3</p>
            </nova-tab>
          </nova-tabs>
        </section>
      </main>

      <footer style={styles.footer}>
        <p>
          <a href="../../docs/REACT-INTEGRATION.md" style={{ color: '#818cf8' }}>
            Xem đầy đủ: docs/REACT-INTEGRATION.md
          </a>
        </p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "'Inter', -apple-system, sans-serif",
    minHeight: '100vh',
    background: '#f8fafc',
    color: '#1e293b',
  },
  header: {
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: 'white',
    padding: '2rem',
    textAlign: 'center',
  },
  title: {
    margin: 0,
    fontSize: '1.75rem',
    fontWeight: 700,
  },
  subtitle: {
    margin: '0.5rem 0 0',
    opacity: 0.9,
    fontSize: '0.95rem',
  },
  main: {
    maxWidth: 720,
    margin: '0 auto',
    padding: '2rem',
  },
  section: {
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: '1.5rem',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    margin: '0 0 0.5rem',
    fontSize: '1.15rem',
    fontWeight: 600,
  },
  note: {
    margin: '0 0 1rem',
    fontSize: '0.85rem',
    color: '#64748b',
    lineHeight: 1.5,
  },
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  small: {
    fontSize: '0.8rem',
    color: '#64748b',
    margin: 0,
  },
  footer: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: '0.85rem',
    color: '#64748b',
  },
};

export default App;

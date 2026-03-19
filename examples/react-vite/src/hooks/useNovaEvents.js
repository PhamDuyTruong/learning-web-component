import { useRef, useEffect } from 'react';

/**
 * Hook: gắn event listeners lên custom element qua ref.
 * Trả về ref để gán vào custom element.
 *
 * @param {Object} eventMap - { 'event-name': (e) => {} }
 * @returns {React.RefObject} ref gán vào <nova-*>
 *
 * @example
 * const inputRef = useNovaEvents({
 *   'nova-input': (e) => setValue(e.detail?.value),
 *   'nova-change': (e) => console.log(e.detail),
 * });
 * return <nova-input ref={inputRef} label="Email" />;
 */
export function useNovaEvents(eventMap = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof eventMap !== 'object') return;

    const entries = Object.entries(eventMap).filter(
      ([_, handler]) => typeof handler === 'function'
    );
    entries.forEach(([eventName, handler]) => {
      el.addEventListener(eventName, handler);
    });

    return () => {
      entries.forEach(([eventName, handler]) => {
        el.removeEventListener(eventName, handler);
      });
    };
  }, [eventMap]);

  return ref;
}

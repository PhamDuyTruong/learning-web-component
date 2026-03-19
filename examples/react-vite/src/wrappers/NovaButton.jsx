import { forwardRef, useRef, useImperativeHandle } from 'react';

/**
 * Wrapper React cho <nova-button>.
 * Forward ref để parent có thể gọi .focus() hoặc truy cập DOM.
 */
export const NovaButton = forwardRef((props, ref) => {
  const elRef = useRef(null);
  const { children, ...rest } = props;

  useImperativeHandle(ref, () => elRef.current, []);

  return (
    <nova-button ref={elRef} {...rest}>
      {children}
    </nova-button>
  );
});

NovaButton.displayName = 'NovaButton';

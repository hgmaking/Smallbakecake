import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The main heading of each screen. When a new screen opens, focus moves
 * here so screen reader users hear where they are.
 */
export function ScreenHeading({ children, step }: { children: ReactNode; step?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      {step && <p className="step-count">{step}</p>}
      <h1 ref={ref} tabIndex={-1}>
        {children}
      </h1>
    </>
  );
}

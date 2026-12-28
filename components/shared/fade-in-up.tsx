'use client';

import { cn } from 'cn';
import * as React from 'react';

interface FadeInUpProps extends React.HTMLAttributes<HTMLDivElement> {
  delayMs?: number;
}

export function FadeInUp({
  children,
  className,
  delayMs = 0,
  style,
  ...props
}: FadeInUpProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        visible ? 'animate-fade-in-up' : 'translate-y-4 opacity-0',
        className,
      )}
      style={
        delayMs > 0
          ? { ...style, animationDelay: `${delayMs}ms` }
          : style
      }
      {...props}
    >
      {children}
    </div>
  );
}

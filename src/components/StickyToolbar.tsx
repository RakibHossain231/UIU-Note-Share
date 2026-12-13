import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface StickyToolbarProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Sticky toolbar docked directly beneath the compact breadcrumb bar.
 * Once docked at the top, activates a clean background mask above and behind itself
 * so scrolling cards begin hiding at the bottom edge of the toolbar and never peek
 * into the gap above it or behind the breadcrumb bar.
 */
export const StickyToolbar: React.FC<StickyToolbarProps> = ({ children, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const checkStuck = () => {
      const el = ref.current;
      if (!el) return;
      const threshold = window.innerWidth >= 1024 ? 48 : 100;
      const rect = el.getBoundingClientRect();
      setIsStuck(rect.top <= threshold + 1);
    };

    checkStuck();
    window.addEventListener('scroll', checkStuck, { passive: true });
    window.addEventListener('resize', checkStuck);
    return () => {
      window.removeEventListener('scroll', checkStuck);
      window.removeEventListener('resize', checkStuck);
    };
  }, []);

  return (
    <div ref={ref} className="sticky top-[100px] z-20 lg:top-[48px]">
      {/* Masks scrolled content above, behind, and with a clean breathing gap below the docked toolbar */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -inset-x-1 -top-[120px] -bottom-3 -z-10 bg-background transition-opacity duration-75',
          isStuck ? 'opacity-100' : 'opacity-0'
        )}
      />
      {/* Soft fade edge right below the gap so cards disappear smoothly */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -inset-x-1 -bottom-[26px] -z-10 h-3.5 bg-gradient-to-b from-background to-transparent transition-opacity duration-75',
          isStuck ? 'opacity-100' : 'opacity-0'
        )}
      />
      <div
        className={cn(
          'rounded-2xl transition-colors duration-150',
          isStuck
            ? 'glass-panel-strong !bg-surface/95 dark:!bg-card/95'
            : 'glass-panel',
          className
        )}
      >
        {children}
      </div>
    </div>
  );
};

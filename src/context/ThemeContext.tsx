import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';

type ThemeTrigger =
  | React.MouseEvent<HTMLElement>
  | { clientX?: number; clientY?: number }
  | undefined;

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: (trigger?: ThemeTrigger) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
});

const applyDomTheme = (dark: boolean) => {
  const root = document.documentElement;
  if (dark) {
    root.classList.add('dark');
    localStorage.setItem('uiu_theme', 'dark');
  } else {
    root.classList.remove('dark');
    localStorage.setItem('uiu_theme', 'light');
  }
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('uiu_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Sync initial DOM class on mount
  useEffect(() => {
    applyDomTheme(isDark);
  }, [isDark]);

  const toggleTheme = useCallback(
    (trigger?: ThemeTrigger) => {
      const nextDark = !isDark;

      // Determine the origin point for the expanding radial wave
      let x = window.innerWidth - 48;
      let y = 48;

      if (trigger && 'currentTarget' in trigger && trigger.currentTarget) {
        const rect = trigger.currentTarget.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else if (trigger && typeof trigger.clientX === 'number' && typeof trigger.clientY === 'number') {
        x = trigger.clientX;
        y = trigger.clientY;
      } else {
        // Keyboard shortcut (Alt+D): originate from the visible theme toggle button
        const toggles = Array.from(document.querySelectorAll<HTMLElement>('[data-theme-toggle="true"]'));
        const visibleToggle = toggles.find(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        if (visibleToggle) {
          const rect = visibleToggle.getBoundingClientRect();
          x = rect.left + rect.width / 2;
          y = rect.top + rect.height / 2;
        }
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
      };

      if (prefersReducedMotion || typeof docWithTransition.startViewTransition !== 'function') {
        applyDomTheme(nextDark);
        setIsDark(nextDark);
        return;
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      // Pause CSS element transitions during snapshot capture so the wave reveals cleanly
      document.documentElement.classList.add('theme-transitioning');

      const transition = docWithTransition.startViewTransition(() => {
        applyDomTheme(nextDark);
        flushSync(() => {
          setIsDark(nextDark);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 560,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Ignore aborted transitions (e.g. rapid double toggle)
        });

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
    },
    [isDark]
  );

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

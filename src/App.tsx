import React, { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { SidebarProvider, useSidebar } from './context/SidebarContext';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import { NavigationProvider, useNavigationTrail } from './context/NavigationContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageRouteMap } from './components/PageRouteMap';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ScrollToTop } from './components/ScrollToTop';
import { analytics } from './services/analyticsService';
import { HomePage } from './pages/HomePage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { ContributorsPage } from './pages/ContributorsPage';
import { HowToUsePage } from './pages/HowToUsePage';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { SavedPage } from './pages/SavedPage';
import { cn } from '@/lib/utils';

const AnalyticsTracker: React.FC = () => {
  const location = useLocation();
  useEffect(() => {
    analytics.trackPageView(location.pathname + location.search);
  }, [location]);
  return null;
};

/** Subtle, calm radial ambient backdrop */
const RadialBackdrop: React.FC = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
    <div
      className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full opacity-25 blur-3xl dark:opacity-18"
      style={{
        background: 'radial-gradient(circle, hsl(var(--primary) / 0.45) 0%, transparent 70%)',
      }}
    />
    <div
      className="absolute -bottom-32 -right-24 h-[520px] w-[520px] rounded-full opacity-25 blur-3xl dark:opacity-20"
      style={{
        background: 'radial-gradient(circle, hsl(220 45% 58% / 0.32) 0%, transparent 72%)',
      }}
    />
    <div className="absolute left-1/2 top-1/2 h-[960px] w-[960px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/[0.03] dark:border-white/[0.03]" />
    <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/[0.03] dark:border-white/[0.03]" />
  </div>
);

const AppShell: React.FC = () => {
  const { isCollapsed } = useSidebar();
  const { toggleTheme } = useTheme();
  const { goBack, goForward } = useNavigationTrail();
  const navigate = useNavigate();
  const location = useLocation();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const lastPopstateRef = useRef<number>(0);
  const pendingStepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onPopState = () => {
      lastPopstateRef.current = performance.now();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (pendingStepTimerRef.current !== null) {
        window.clearTimeout(pendingStepTimerRef.current);
      }
    };
  }, []);

  // Standard global keyboard shortcuts (Alt+Arrow, Ctrl+K, /, ?, Alt+D, Alt+1..5, Ctrl+Shift+A)
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Secret Admin shortcut (Ctrl+Shift+A or Alt+A)
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) ||
        (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'A' || e.key === 'a'))
      ) {
        e.preventDefault();
        if (e.repeat) return;
        navigate('/admin');
        return;
      }

      // Ctrl+K / Cmd+K: if no search bar exists on current page, jump to '/' and focus search
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'k' || e.key === 'K')) {
        const activeSearch = document.querySelector<HTMLInputElement>('[data-page-search="true"]');
        if (!activeSearch) {
          e.preventDefault();
          if (e.repeat) return;
          if (location.pathname !== '/') {
            navigate('/');
          }
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent('uiu:focus-search'));
          }, 80);
        }
        return;
      }

      // Alt+ArrowLeft / Alt+ArrowRight: clean 1-step Back (Undo) / Forward (Redo)
      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      ) {
        // On macOS, Option+Arrow moves cursor by word inside text inputs
        if (isMac && isTypingTarget(e.target)) return;

        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (pendingStepTimerRef.current !== null) return;

        const pressedAt = performance.now();
        const isBack = e.key === 'ArrowLeft';

        // Short 30ms check: if a browser ignored preventDefault() and already fired native
        // popstate for Alt+Arrow, skip calling goBack/goForward so we never double-step.
        pendingStepTimerRef.current = window.setTimeout(() => {
          pendingStepTimerRef.current = null;
          if (lastPopstateRef.current >= pressedAt) return;
          if (isBack) {
            goBack();
          } else {
            goForward();
          }
        }, 30);
        return;
      }

      // Ignore non-modifier shortcuts while typing in inputs
      if (isTypingTarget(e.target)) return;

      // '/' on a page without an inline search jumps to '/' and focuses search
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const activeSearch = document.querySelector<HTMLInputElement>('[data-page-search="true"]');
        if (!activeSearch) {
          e.preventDefault();
          if (e.repeat) return;
          navigate('/');
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent('uiu:focus-search'));
          }, 80);
        }
        return;
      }

      // '?' toggles keyboard shortcuts modal
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (e.repeat) return;
        setShortcutsOpen(prev => !prev);
        return;
      }

      // Alt+D toggles Dark / Light mode
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        if (e.repeat) return;
        toggleTheme();
        return;
      }

      // Alt+1..5 quick page navigation
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const routeMap: Record<string, string> = {
          '1': '/',
          '2': '/contributors',
          '3': '/how-to-use',
          '4': '/about',
          '5': '/saved',
        };
        if (routeMap[e.key]) {
          e.preventDefault();
          if (e.repeat) return;
          if (location.pathname !== routeMap[e.key] || location.search !== '') {
            navigate(routeMap[e.key]);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [navigate, location.pathname, location.search, toggleTheme, goBack, goForward]);

  return (
    <div
      className={cn(
        'relative min-h-screen transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        isCollapsed ? 'lg:pl-[92px]' : 'lg:pl-[276px]'
      )}
    >
      <RadialBackdrop />
      <Navbar onOpenShortcuts={() => setShortcutsOpen(true)} />
      <div className="flex min-h-screen flex-col">
        <main className="mx-auto w-full max-w-[1680px] flex-1 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-5">
          <PageRouteMap />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/course/:courseId" element={<CourseDetailPage />} />
            <Route path="/contributors" element={<ContributorsPage />} />
            <Route path="/how-to-use" element={<HowToUsePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/saved" element={<SavedPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <div className="pb-24 lg:pb-5">
          <Footer />
        </div>
      </div>

      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <SidebarProvider>
          <ToastProvider>
            <DataProvider>
              <NavigationProvider>
                <AnalyticsTracker />
                <ScrollToTop />
                <MotionConfig reducedMotion="user">
                  <AppShell />
                </MotionConfig>
              </NavigationProvider>
            </DataProvider>
          </ToastProvider>
        </SidebarProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookmarkCheck, BookmarkMinus } from 'lucide-react';
import { useSidebar } from './SidebarContext';
import { cn } from '@/lib/utils';

interface ToastOptions {
  message: string;
  variant?: 'saved' | 'removed';
  actionLabel?: string;
  actionTo?: string;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const counter = useRef(0);
  const navigate = useNavigate();
  const { isCollapsed } = useSidebar();

  const dismiss = useCallback(() => setToast(null), []);

  const showToast = useCallback((options: ToastOptions) => {
    counter.current += 1;
    setToast({ ...options, id: counter.current });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={cn(
          'pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 transition-[padding] duration-300 lg:bottom-6',
          isCollapsed ? 'lg:pl-[92px]' : 'lg:pl-[276px]'
        )}
      >
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="glass-panel-strong pointer-events-auto flex max-w-md items-center gap-3 rounded-xl py-2 pl-2.5 pr-4"
            >
              <span className="radial-orb-accent flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white">
                {toast.variant === 'removed' ? (
                  <BookmarkMinus className="h-4 w-4" />
                ) : (
                  <BookmarkCheck className="h-4 w-4" />
                )}
              </span>
              <span className="text-sm font-semibold text-foreground">{toast.message}</span>
              {toast.actionLabel && toast.actionTo && (
                <button
                  onClick={() => {
                    dismiss();
                    navigate(toast.actionTo as string);
                  }}
                  className="ml-1 rounded-md bg-primary/14 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {toast.actionLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Keyboard, X } from 'lucide-react';
import { KEYBOARD_SHORTCUTS, ShortcutCategory } from '../data/shortcuts';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LEFT_COLUMN_CATEGORIES: ShortcutCategory[] = ['Navigation', 'Interface'];
const RIGHT_COLUMN_CATEGORIES: ShortcutCategory[] = ['Quick Jump', 'Search & Actions'];

const ShortcutGroup: React.FC<{ category: ShortcutCategory }> = ({ category }) => {
  const items = KEYBOARD_SHORTCUTS.filter((s) => s.category === category);
  return (
    <div className="space-y-1">
      <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary/90">
        {category}
      </h4>
      <ul className="divide-y divide-border/40">
        {items.map((item) => (
          <li key={`${category}-${item.description}`} className="flex items-center justify-between gap-3 py-1.5 text-xs">
            <span className="text-foreground/85">{item.description}</span>
            <span className="flex shrink-0 items-center gap-1">
              {item.keys.map((k) => (
                <kbd
                  key={k}
                  className="rounded border border-border/70 bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground"
                >
                  {k}
                </kbd>
              ))}
              {item.altKeys && (
                <>
                  <span className="text-[10px] text-muted-foreground">/</span>
                  {item.altKeys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded border border-border/70 bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground"
                    >
                      {k}
                    </kbd>
                  ))}
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="overlay-scrim fixed inset-0 z-[110] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong relative max-h-[92vh] w-full max-w-[840px] overflow-y-auto rounded-2xl p-5 sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close shortcuts"
          className="modal-close-btn absolute right-4 top-4 h-8 w-8"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-center gap-2.5 border-b border-border/40 pb-3 pr-10">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/14 text-primary">
            <Keyboard className="h-4 w-4" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3 id="shortcuts-title" className="font-display text-base font-bold text-card-foreground">
              Keyboard Shortcuts
            </h3>
            <span className="text-xs text-muted-foreground">
              Also available anytime under How to Use → Shortcuts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-border/45 bg-foreground/[0.02] p-4 dark:bg-white/[0.02]">
            {LEFT_COLUMN_CATEGORIES.map((category) => (
              <ShortcutGroup key={category} category={category} />
            ))}
          </div>
          <div className="space-y-4 rounded-xl border border-border/45 bg-foreground/[0.02] p-4 dark:bg-white/[0.02]">
            {RIGHT_COLUMN_CATEGORIES.map((category) => (
              <ShortcutGroup key={category} category={category} />
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

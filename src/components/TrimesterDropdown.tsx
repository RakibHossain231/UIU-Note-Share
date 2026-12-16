import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrimesterDropdownProps {
  value: number | 'all';
  onChange: (value: number | 'all') => void;
  className?: string;
}

const TRIMESTER_OPTIONS: Array<{ value: number | 'all'; label: string }> = [
  { value: 'all', label: 'All Trimesters' },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: `Trimester-${i + 1}`,
  })),
];

export const TrimesterDropdown: React.FC<TrimesterDropdownProps> = ({
  value,
  onChange,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 176,
  });

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 176);
    const maxLeft = window.innerWidth - menuWidth - 12;
    setMenuPos({
      top: rect.bottom + 6,
      left: Math.max(12, Math.min(rect.left, maxLeft)),
      width: menuWidth,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  const activeLabel = value === 'all' ? 'All Trimesters' : `Trimester-${value}`;

  return (
    <div className={cn('relative shrink-0', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'glass-input flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:min-w-[162px] sm:text-sm',
          value !== 'all'
            ? 'border-primary/40 bg-primary/10 text-primary'
            : 'text-foreground hover:border-primary/40'
        )}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Calendar className={cn('h-3.5 w-3.5 shrink-0', value !== 'all' ? 'text-primary' : 'text-muted-foreground')} />
          <span className="truncate">{activeLabel}</span>
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150',
            open && 'rotate-180 text-primary'
          )}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Select trimester"
            style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            className="glass-panel-strong fixed z-[95] max-h-64 overflow-y-auto rounded-xl p-1"
          >
            {TRIMESTER_OPTIONS.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors',
                    isSelected
                      ? 'bg-primary/14 font-semibold text-primary'
                      : 'text-foreground hover:bg-foreground/[0.05] dark:hover:bg-white/[0.06]'
                  )}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};

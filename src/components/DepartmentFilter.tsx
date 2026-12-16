import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Code, Database, Zap, TrendingUp, Building, Layers, Pill, Dna, ChevronDown, Check } from 'lucide-react';
import { useData } from '../context/DataContext';
import { cn } from '@/lib/utils';

interface DepartmentFilterProps {
  mode?: 'courses' | 'contributors';
  value?: string;
  onChange?: (dept: string) => void;
  className?: string;
}

export const DepartmentFilter: React.FC<DepartmentFilterProps> = ({
  mode = 'courses',
  value,
  onChange,
  className,
}) => {
  const {
    departments,
    selectedDepartment: ctxSelectedDepartment,
    setSelectedDepartment: ctxSetSelectedDepartment,
    courses,
    contributors,
  } = useData();
  const selectedDepartment = value ?? ctxSelectedDepartment;
  const setSelectedDepartment = onChange ?? ctxSetSelectedDepartment;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 210,
  });

  const getIcon = (code: string) => {
    switch (code.toUpperCase()) {
      case 'CSE': return Code;
      case 'DS': return Database;
      case 'EEE': return Zap;
      case 'BBA': return TrendingUp;
      case 'CIVIL': return Building;
      case 'PHARMACY': return Pill;
      case 'BGE': return Dna;
      default: return Layers;
    }
  };

  const getCount = (deptCode: string) => {
    if (mode === 'contributors') {
      if (deptCode === 'All') return contributors.length;
      return contributors.filter(c => c.department.toLowerCase() === deptCode.toLowerCase()).length;
    }
    if (deptCode === 'All') return courses.length;
    return courses.filter(c => c.department.toLowerCase() === deptCode.toLowerCase()).length;
  };

  const activeDepartments = useMemo(() => {
    return departments.filter(dept => getCount(dept.code) > 0);
  }, [departments, mode, courses, contributors]);

  useEffect(() => {
    if (
      activeDepartments.length > 0 &&
      selectedDepartment !== 'All' &&
      !activeDepartments.some(d => d.code.toLowerCase() === selectedDepartment.toLowerCase())
    ) {
      setSelectedDepartment('All');
    }
  }, [activeDepartments, selectedDepartment, setSelectedDepartment]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 210);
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

  const activeDeptObj = activeDepartments.find(
    d => d.code.toLowerCase() === selectedDepartment.toLowerCase()
  );
  const ActiveIcon = selectedDepartment === 'All' ? Layers : getIcon(selectedDepartment);
  const activeLabel =
    selectedDepartment === 'All'
      ? 'All Departments'
      : activeDeptObj?.shortName || selectedDepartment;

  return (
    <div className={cn('relative shrink-0', className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'glass-input flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors sm:min-w-[178px] sm:text-sm',
          selectedDepartment !== 'All'
            ? 'border-primary/40 bg-primary/10 text-primary'
            : 'text-foreground hover:border-primary/40'
        )}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <ActiveIcon
            className={cn(
              'h-3.5 w-3.5 shrink-0',
              selectedDepartment !== 'All' ? 'text-primary' : 'text-muted-foreground'
            )}
          />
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
            aria-label="Select department"
            style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
            className="glass-panel-strong fixed z-[95] max-h-72 overflow-y-auto rounded-xl p-1"
          >
            {/* All Departments Option */}
            <button
              type="button"
              role="option"
              aria-selected={selectedDepartment === 'All'}
              onClick={() => {
                setSelectedDepartment('All');
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors',
                selectedDepartment === 'All'
                  ? 'bg-primary/14 font-semibold text-primary'
                  : 'text-foreground hover:bg-foreground/[0.05] dark:hover:bg-white/[0.06]'
              )}
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Layers className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">All Departments</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5">
                <span className="rounded bg-foreground/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-muted-foreground dark:bg-white/[0.08]">
                  {getCount('All')}
                </span>
                {selectedDepartment === 'All' && <Check className="h-3.5 w-3.5 text-primary" />}
              </span>
            </button>

            <div className="my-1 border-t border-border/40" />

            {/* Individual Active Departments */}
            {activeDepartments.map((dept) => {
              const Icon = getIcon(dept.code);
              const isSelected = selectedDepartment.toLowerCase() === dept.code.toLowerCase();
              const count = getCount(dept.code);

              return (
                <button
                  key={dept.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedDepartment(dept.code);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-medium transition-colors',
                    isSelected
                      ? 'bg-primary/14 font-semibold text-primary'
                      : 'text-foreground hover:bg-foreground/[0.05] dark:hover:bg-white/[0.06]'
                  )}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{dept.shortName}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    <span className="rounded bg-foreground/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-muted-foreground dark:bg-white/[0.08]">
                      {count}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};

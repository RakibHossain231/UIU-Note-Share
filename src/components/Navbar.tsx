import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Moon,
  Sun,
  Users,
  Info,
  ShieldCheck,
  Bookmark,
  Layers,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Keyboard,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSidebar } from '../context/SidebarContext';
import { useData } from '../context/DataContext';
import { cn } from '@/lib/utils';

interface NavbarProps {
  onOpenShortcuts?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenShortcuts }) => {
  const { isDark, toggleTheme } = useTheme();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const { pinnedCourseIds, courses, isAdmin } = useData();
  const location = useLocation();

  const savedCount = useMemo(
    () => courses.filter(c => pinnedCourseIds.includes(c.id)).length,
    [courses, pinnedCourseIds]
  );

  const navLinks = [
    { label: 'All Courses', path: '/', icon: Layers },
    { label: 'Contributors', path: '/contributors', icon: Users },
    { label: 'How to Use', path: '/how-to-use', icon: HelpCircle },
    { label: 'About Creators', path: '/about', icon: Info },
  ];

  const scrollTopIfSame = (path: string) => {
    if (location.pathname === path) window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const themeIcon = isDark ? (
    <Sun className="h-4 w-4 shrink-0 text-primary" />
  ) : (
    <Moon className="h-4 w-4 shrink-0 text-foreground" />
  );

  return (
    <>
      {/* DESKTOP: Clean Expandable / Collapsible Translucent Glass Sidebar */}
      <aside
        className={cn(
          'glass-panel-strong fixed inset-y-3 left-3 z-40 hidden flex-col rounded-2xl px-3 py-4 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex',
          isCollapsed ? 'w-[68px]' : 'w-[252px]'
        )}
      >
        {/* Edge Collapse / Expand Toggle */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
          className="glass-panel-strong absolute -right-3.5 top-6 z-50 flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Brand (pixel-locked 44px icon slot) */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
          title="UIU Note Share"
          className="mb-5 flex h-10 w-full items-center overflow-hidden"
        >
          <div className="flex w-[44px] shrink-0 items-center justify-center">
            <div className="radial-orb-accent flex h-9 w-9 items-center justify-center rounded-xl text-white">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <div
            className={cn(
              'min-w-0 overflow-hidden whitespace-nowrap pl-1.5 transition-opacity duration-200',
              isCollapsed ? 'pointer-events-none opacity-0' : 'opacity-100'
            )}
          >
            <div className="font-display text-sm font-bold leading-none tracking-tight text-foreground">
              UIU <span className="text-primary">Note</span> Share
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Academic Hub
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex w-full flex-col gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => scrollTopIfSame(link.path)}
                title={isCollapsed ? link.label : undefined}
                className={cn(
                  'group relative flex h-10 w-full items-center rounded-xl border text-sm font-semibold transition-colors duration-200',
                  isActive
                    ? 'border-primary/30 bg-primary/12 text-primary dark:border-primary/35 dark:bg-primary/15'
                    : 'border-transparent text-foreground/85 hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.06]'
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary transition-opacity duration-200',
                    isActive ? 'opacity-100' : 'opacity-0'
                  )}
                />

                <span className="flex w-[44px] shrink-0 items-center justify-center">
                  <Icon
                    className={cn(
                      'h-4 w-4 transition-colors',
                      isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                    )}
                  />
                </span>

                <span
                  className={cn(
                    'overflow-hidden whitespace-nowrap pr-3 transition-opacity duration-200',
                    isCollapsed ? 'pointer-events-none w-0 opacity-0' : 'opacity-100'
                  )}
                >
                  {link.label}
                </span>

                {isCollapsed && (
                  <span className="glass-panel-strong pointer-events-none absolute left-[calc(100%+12px)] z-50 -translate-x-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                    {link.label}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="my-2 w-full border-t border-border/40" />

          {/* Saved Courses */}
          <Link
            to="/saved"
            title={isCollapsed ? `Saved Courses (${savedCount})` : 'Saved Courses'}
            onClick={() => scrollTopIfSame('/saved')}
            className={cn(
              'group relative flex h-10 w-full items-center rounded-xl border text-sm font-semibold transition-colors duration-200',
              location.pathname === '/saved'
                ? 'border-primary/30 bg-primary/12 text-primary dark:border-primary/35 dark:bg-primary/15'
                : 'border-transparent text-foreground/85 hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.06]'
            )}
          >
            <span
              aria-hidden
              className={cn(
                'absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary transition-opacity duration-200',
                location.pathname === '/saved' ? 'opacity-100' : 'opacity-0'
              )}
            />

            <span className="relative flex w-[44px] shrink-0 items-center justify-center">
              <Bookmark
                className={cn(
                  'h-4 w-4 transition-colors',
                  location.pathname === '/saved'
                    ? 'fill-current text-primary'
                    : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              {isCollapsed && savedCount > 0 && (
                <span className="absolute right-1.5 top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-bold text-primary-foreground">
                  {savedCount}
                </span>
              )}
            </span>

            <span
              className={cn(
                'flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap pr-3 transition-opacity duration-200',
                isCollapsed ? 'pointer-events-none w-0 opacity-0' : 'opacity-100'
              )}
            >
              <span>Saved</span>
              <span
                className={cn(
                  'rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums',
                  location.pathname === '/saved'
                    ? 'bg-primary/20 text-primary'
                    : savedCount > 0
                      ? 'bg-foreground/10 text-foreground'
                      : 'bg-muted/70 text-muted-foreground'
                )}
              >
                {savedCount}
              </span>
            </span>

            {isCollapsed && (
              <span className="glass-panel-strong pointer-events-none absolute left-[calc(100%+12px)] z-50 -translate-x-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                Saved ({savedCount})
              </span>
            )}
          </Link>
        </nav>

        {/* Bottom Controls */}
        <div className="mt-auto flex w-full flex-col gap-1.5 border-t border-border/40 pt-3">
          {isAdmin && (
            <Link
              to="/admin"
              title="Admin Control Center"
              className="btn-radial-secondary group relative flex h-10 w-full items-center rounded-xl text-xs font-semibold"
            >
              <span className="flex w-[44px] shrink-0 items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span
                className={cn(
                  'overflow-hidden whitespace-nowrap pr-3 transition-opacity duration-200',
                  isCollapsed ? 'pointer-events-none w-0 opacity-0' : 'opacity-100'
                )}
              >
                Admin Panel
              </span>
              {isCollapsed && (
                <span className="glass-panel-strong pointer-events-none absolute left-[calc(100%+12px)] z-50 -translate-x-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                  Admin Panel
                </span>
              )}
            </Link>
          )}

          <button
            onClick={(e) => toggleTheme(e)}
            data-theme-toggle="true"
            aria-label="Toggle theme"
            title={isDark ? 'Switch to light mode (Alt+D)' : 'Switch to dark mode (Alt+D)'}
            className="glass-pill group relative flex h-10 w-full items-center rounded-xl text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
          >
            <span className="flex w-[44px] shrink-0 items-center justify-center">
              {themeIcon}
            </span>
            <span
              className={cn(
                'flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap pr-3 transition-opacity duration-200',
                isCollapsed ? 'pointer-events-none w-0 opacity-0' : 'opacity-100'
              )}
            >
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              <kbd className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                Alt+D
              </kbd>
            </span>
            {isCollapsed && (
              <span className="glass-panel-strong pointer-events-none absolute left-[calc(100%+12px)] z-50 -translate-x-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}
          </button>

          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts (?)"
              className="group relative flex h-9 w-full items-center rounded-xl text-[11px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.06]"
            >
              <span className="flex w-[44px] shrink-0 items-center justify-center">
                <Keyboard className="h-3.5 w-3.5" />
              </span>
              <span
                className={cn(
                  'flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap pr-3 transition-opacity duration-200',
                  isCollapsed ? 'pointer-events-none w-0 opacity-0' : 'opacity-100'
                )}
              >
                <span>Shortcuts</span>
                <kbd className="rounded border border-border/60 bg-muted/50 px-1.5 py-0.5 font-mono text-[10px]">
                  ?
                </kbd>
              </span>
              {isCollapsed && (
                <span className="glass-panel-strong pointer-events-none absolute left-[calc(100%+12px)] z-50 -translate-x-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100">
                  Shortcuts (?)
                </span>
              )}
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE / TABLET: Compact Sticky Frosted Top Header (no sidebar search clutter) */}
      <header className="glass-panel-strong sticky top-0 z-40 border-x-0 border-t-0 px-4 py-2.5 lg:hidden">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5"
          >
            <div className="radial-orb-accent flex h-8 w-8 items-center justify-center rounded-lg text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              UIU <span className="text-primary">Note</span> Share
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                aria-label="Keyboard shortcuts"
                title="Keyboard shortcuts (?)"
                className="glass-pill flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Keyboard className="h-4 w-4" />
              </button>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                aria-label="Admin Dashboard"
                className="glass-pill flex h-8 w-8 items-center justify-center rounded-lg text-foreground transition-colors hover:border-primary/40"
              >
                <ShieldCheck className="h-4 w-4" />
              </Link>
            )}
            <button
              onClick={(e) => toggleTheme(e)}
              data-theme-toggle="true"
              aria-label="Toggle theme"
              className="glass-pill flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
            >
              {themeIcon}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE / TABLET: Compact Frosted Bottom Dock */}
      <nav className="glass-panel-strong fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl p-1 lg:hidden">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => scrollTopIfSame(link.path)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors',
                isActive ? 'bg-primary/14 text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="max-w-full truncate">{link.label}</span>
            </Link>
          );
        })}
        <Link
          to="/saved"
          onClick={() => scrollTopIfSame('/saved')}
          className={cn(
            'relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors',
            location.pathname === '/saved' ? 'bg-primary/14 text-primary' : 'text-muted-foreground'
          )}
        >
          <Bookmark className={cn('h-4 w-4', location.pathname === '/saved' && 'fill-current')} />
          <span>Saved</span>
          {savedCount > 0 && (
            <span className="absolute right-2 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-bold text-primary-foreground">
              {savedCount}
            </span>
          )}
        </Link>
      </nav>
    </>
  );
};

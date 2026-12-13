import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { useNavigationTrail, BreadcrumbNode } from '../context/NavigationContext';
import { useData } from '../context/DataContext';
import { cn } from '@/lib/utils';

export const PageRouteMap: React.FC = () => {
  const location = useLocation();
  const { nestedNodes, onPageRootClick, cameFromSaved, navigateBackOrTo } = useNavigationTrail();
  const { courses, setSearchQuery } = useData();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const segments = useMemo<BreadcrumbNode[]>(() => {
    const pathname = location.pathname;

    if (pathname === '/') {
      const root: BreadcrumbNode = {
        label: 'All Courses',
        to: nestedNodes.length > 0 ? '/' : undefined,
        onClick:
          nestedNodes.length > 0
            ? () => {
                setSearchQuery('');
                onPageRootClick?.();
              }
            : undefined,
      };
      return [root, ...nestedNodes];
    }

    if (pathname.startsWith('/course/')) {
      const courseId = decodeURIComponent(pathname.replace('/course/', ''));
      const found = courses.find(
        c =>
          c.id === courseId ||
          c.code.toLowerCase().replace(/[\s-]/g, '') === courseId.toLowerCase().replace(/[\s-]/g, '')
      );

      const base: BreadcrumbNode[] = [];
      if (cameFromSaved) {
        base.push({ label: 'Saved Courses', to: '/saved' });
      } else {
        base.push({
          label: 'All Courses',
          to: '/',
          onClick: () => setSearchQuery(''),
        });
        if (found?.department) {
          const dept = found.department;
          base.push({
            label: dept,
            to: `/?dept=${encodeURIComponent(dept)}`,
            onClick: () => setSearchQuery(''),
          });
        }
      }

      const courseNode: BreadcrumbNode = {
        label: found ? found.code : courseId.toUpperCase(),
        to: nestedNodes.length > 0 ? pathname : undefined,
      };

      return [...base, courseNode, ...nestedNodes];
    }

    if (pathname === '/saved') {
      return [{ label: 'Saved Courses', to: nestedNodes.length > 0 ? '/saved' : undefined }, ...nestedNodes];
    }

    if (pathname === '/contributors') {
      const root: BreadcrumbNode = {
        label: 'Contributors',
        to: nestedNodes.length > 0 ? '/contributors' : undefined,
      };
      return [root, ...nestedNodes];
    }

    if (pathname === '/how-to-use') {
      return [
        { label: 'How to Use', to: location.search ? '/how-to-use' : undefined },
        ...nestedNodes,
      ];
    }

    if (pathname === '/about') {
      return [{ label: 'About Creators' }, ...nestedNodes];
    }

    if (pathname === '/admin') {
      return [{ label: 'Admin Panel' }, ...nestedNodes];
    }

    return [{ label: 'All Courses', to: '/' }, ...nestedNodes];
  }, [location.pathname, location.search, nestedNodes, onPageRootClick, cameFromSaved, courses, setSearchQuery]);

  const parentNode = segments.length > 1 ? segments[segments.length - 2] : null;

  const handleNodeAction = (node: BreadcrumbNode) => {
    if (node.onClick) node.onClick();
    if (node.to) {
      navigateBackOrTo(node.to);
    }
  };

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'sticky top-[52px] z-30 -mx-4 mb-2 flex h-10 items-center gap-2.5 px-4 text-xs transition-colors duration-200 sm:-mx-6 sm:px-6 lg:top-0 lg:mx-0 lg:rounded-b-xl lg:px-3.5',
        isScrolled
          ? 'border-b border-border/35 bg-background/95 backdrop-blur-lg lg:border-x'
          : 'border-b border-transparent bg-transparent lg:border-x lg:border-x-transparent'
      )}
    >
      {parentNode && (Boolean(parentNode.to) || Boolean(parentNode.onClick)) && (
        <button
          type="button"
          onClick={() => handleNodeAction(parentNode)}
          aria-label={`Back to ${parentNode.label}`}
          title={`Back to ${parentNode.label} (Alt+←)`}
          className="glass-pill flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:border-primary/45 hover:bg-primary/14 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      )}

      <ol className="scrollbar-none flex min-w-0 items-center gap-1.5 overflow-x-auto">
        {segments.map((node, index) => {
          const isCurrent = index === segments.length - 1;
          const isClickable = !isCurrent && (Boolean(node.to) || Boolean(node.onClick));

          return (
            <li key={`${node.label}-${index}`} className="flex shrink-0 items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
              )}

              {isCurrent ? (
                <span aria-current="page" className="font-semibold text-foreground">
                  {node.label}
                </span>
              ) : isClickable ? (
                <button
                  type="button"
                  onClick={() => handleNodeAction(node)}
                  className="font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  {node.label}
                </button>
              ) : (
                <span className="font-medium text-muted-foreground">
                  {node.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

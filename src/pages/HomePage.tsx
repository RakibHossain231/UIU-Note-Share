import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Search,
  GraduationCap,
  UploadCloud,
  HelpCircle,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useSidebar } from '../context/SidebarContext';
import { useNavigationTrail } from '../context/NavigationContext';
import { CourseCard } from '../components/CourseCard';
import { DepartmentFilter } from '../components/DepartmentFilter';
import { PageSearchInput } from '../components/PageSearchInput';
import { TrimesterDropdown } from '../components/TrimesterDropdown';
import { StickyToolbar } from '../components/StickyToolbar';
import { ContributeModal } from '../components/ContributeModal';

export const HomePage: React.FC = () => {
  const { courses, resources, contributors, visitorCount, searchQuery, setSearchQuery } = useData();
  const { isCollapsed } = useSidebar();
  const { setNestedNodes } = useNavigationTrail();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isContributeOpen, setIsContributeOpen] = useState(false);

  const selectedDepartment = searchParams.get('dept') || 'All';
  const rawTrim = searchParams.get('trim');
  const parsedTrim = rawTrim ? Number(rawTrim) : NaN;
  const selectedTrimester: number | 'all' =
    Number.isInteger(parsedTrim) && parsedTrim >= 1 && parsedTrim <= 12 ? parsedTrim : 'all';

  const setSelectedDepartment = useCallback(
    (dept: string) => {
      if (dept.toLowerCase() === selectedDepartment.toLowerCase()) return;
      const next = new URLSearchParams(searchParams);
      if (dept === 'All') {
        next.delete('dept');
      } else {
        next.set('dept', dept);
      }
      setSearchParams(next);
    },
    [selectedDepartment, searchParams, setSearchParams]
  );

  const setSelectedTrimester = useCallback(
    (trim: number | 'all') => {
      if (trim === selectedTrimester) return;
      const next = new URLSearchParams(searchParams);
      if (trim === 'all') {
        next.delete('trim');
      } else {
        next.set('trim', String(trim));
      }
      setSearchParams(next);
    },
    [selectedTrimester, searchParams, setSearchParams]
  );

  const resetFilters = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  // Sync nested filter/search depth into the breadcrumb path
  useEffect(() => {
    if (searchQuery.trim()) {
      setNestedNodes([{ label: `Search: "${searchQuery.trim()}"` }], () => {
        setSearchQuery('');
      });
      return;
    }
    const nodes: Array<{ label: string; to?: string; onClick?: () => void }> = [];
    if (selectedDepartment !== 'All') {
      nodes.push({
        label: selectedDepartment,
        to: `/?dept=${encodeURIComponent(selectedDepartment)}`,
      });
    }
    if (selectedTrimester !== 'all') {
      nodes.push({ label: `Trimester-${selectedTrimester}` });
    }
    setNestedNodes(nodes);
  }, [searchQuery, selectedDepartment, selectedTrimester, setNestedNodes, setSearchQuery]);

  const filteredCourses = useMemo(() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().replace(/[\s-]/g, '');
      return courses.filter((course) => {
        const code = course.code.toLowerCase().replace(/[\s-]/g, '');
        const title = course.title.toLowerCase().replace(/[\s-]/g, '');
        const abbr = (course.abbr || '').toLowerCase().replace(/[\s-]/g, '');
        const dept = course.department.toLowerCase().replace(/[\s-]/g, '');
        return code.includes(q) || title.includes(q) || abbr.includes(q) || dept.includes(q);
      });
    }

    return courses.filter((course) => {
      if (selectedDepartment !== 'All' && course.department.toLowerCase() !== selectedDepartment.toLowerCase()) {
        return false;
      }
      if (selectedTrimester !== 'all' && course.trimester !== selectedTrimester) {
        return false;
      }
      return true;
    });
  }, [courses, selectedDepartment, selectedTrimester, searchQuery]);

  const gridColsClass = isCollapsed
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    : 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3';

  const isSearching = Boolean(searchQuery.trim());

  return (
    <div className="space-y-5 pb-14">
      {/* Minimal Top Bar */}
      <section className="glass-elevated flex flex-col justify-between gap-3 rounded-2xl px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            UIU <span className="text-primary">Handnotes &amp; Solves</span> Repository
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>
              <strong className="font-mono font-semibold text-foreground">{courses.length}+</strong> Courses
            </span>
            <span aria-hidden>·</span>
            <span>
              <strong className="font-mono font-semibold text-primary">{resources.length}+</strong> Solves &amp; Notes
            </span>
            <span aria-hidden>·</span>
            <span>
              <strong className="font-mono font-semibold text-foreground">{contributors.length}</strong> Contributors
            </span>
            <span aria-hidden className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              <strong className="font-mono font-semibold text-foreground">{visitorCount.toLocaleString()}+</strong> Visits
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsContributeOpen(true)}
            className="btn-radial-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            <span>Contribute Notes</span>
          </button>
          <Link
            to="/how-to-use"
            className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
          >
            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Guide</span>
          </Link>
        </div>
      </section>

      {/* Sticky Single-Row Toolbar: In-Page Search + Department Dropdown + Trimester Dropdown */}
      <StickyToolbar className="p-3 sm:p-3.5">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <PageSearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search course code, title, or acronym (e.g. CSE 2118, Algo)..."
            ariaLabel="Search courses"
            className="flex-1"
          />
          {!isSearching && (
            <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
              <DepartmentFilter
                value={selectedDepartment}
                onChange={setSelectedDepartment}
              />
              <TrimesterDropdown
                value={selectedTrimester}
                onChange={setSelectedTrimester}
              />
            </div>
          )}
        </div>
      </StickyToolbar>

      {/* Courses / Search Results Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
            {isSearching ? <Search className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
          </span>
          <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {isSearching ? 'Search Results' : 'Courses'}
          </h2>
          <span className="glass-pill ml-auto rounded-lg px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-muted-foreground">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="glass-panel rounded-2xl px-6 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="font-display text-base font-bold text-foreground">
              {isSearching ? `No courses match "${searchQuery}"` : 'No courses match your filter'}
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground sm:text-sm">
              {isSearching
                ? 'Try searching by course code (e.g. CSE 2213, EEE), course title (e.g. Algorithm), or acronym.'
                : 'Try selecting a different trimester or department.'}
            </p>
            <button
              onClick={() => {
                if (isSearching) {
                  setSearchQuery('');
                } else {
                  resetFilters();
                }
              }}
              className="btn-radial-primary mt-4 rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
            >
              {isSearching ? 'Clear search' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <div className={gridColsClass}>
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <ContributeModal
        isOpen={isContributeOpen}
        onClose={() => setIsContributeOpen(false)}
      />
    </div>
  );
};

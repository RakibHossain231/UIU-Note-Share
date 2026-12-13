import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useSidebar } from '../context/SidebarContext';
import { CourseCard } from '../components/CourseCard';
import { PageSearchInput } from '../components/PageSearchInput';
import { StickyToolbar } from '../components/StickyToolbar';

export const SavedPage: React.FC = () => {
  const { courses, pinnedCourseIds } = useData();
  const { isCollapsed } = useSidebar();
  const [query, setQuery] = useState('');

  const savedCourses = useMemo(
    () => courses.filter(c => pinnedCourseIds.includes(c.id)),
    [courses, pinnedCourseIds]
  );

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/[\s-]/g, '');
    if (!q) return savedCourses;
    return savedCourses.filter(c => {
      const code = c.code.toLowerCase().replace(/[\s-]/g, '');
      const title = c.title.toLowerCase().replace(/[\s-]/g, '');
      const dept = c.department.toLowerCase().replace(/[\s-]/g, '');
      return code.includes(q) || title.includes(q) || dept.includes(q);
    });
  }, [savedCourses, query]);

  return (
    <div className="space-y-5 pb-14">
      <div className="glass-elevated flex items-center gap-3 rounded-2xl px-4 py-3.5 sm:px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
          <Bookmark className="h-4 w-4 fill-current" />
        </span>
        <div>
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Saved Courses
          </h1>
          <p className="text-xs text-muted-foreground">Your bookmarked subjects for quick access</p>
        </div>
        <span className="glass-pill ml-auto rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-foreground">
          {savedCourses.length}
        </span>
      </div>

      {savedCourses.length > 0 && (
        <StickyToolbar className="p-3.5">
          <PageSearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search saved courses..."
            ariaLabel="Search saved courses"
          />
        </StickyToolbar>
      )}

      {savedCourses.length === 0 ? (
        <div className="glass-panel rounded-2xl px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="font-display text-base font-bold text-foreground">No saved courses yet</h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground sm:text-sm">
            Tap the bookmark icon on any course card to pin your current trimester subjects right here.
          </p>
          <Link
            to="/"
            className="btn-radial-primary mt-5 inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            Browse All Courses
          </Link>
        </div>
      ) : filteredSaved.length === 0 ? (
        <div className="glass-panel rounded-2xl px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Search className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">No saved courses match &quot;{query}&quot;</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="btn-radial-primary mt-4 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div
          className={
            isCollapsed
              ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'
          }
        >
          {filteredSaved.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};

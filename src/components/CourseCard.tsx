import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, FileText, ArrowUpRight } from 'lucide-react';
import { Course } from '../types';
import { useData } from '../context/DataContext';
import { getLatestTrimesterForCourse } from '../utils/trimesterHelper';
import { cn, normalizeCourseColor } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const { resources, pinnedCourseIds, togglePinCourse } = useData();

  const isPinned = pinnedCourseIds.includes(course.id);
  const courseResources = resources.filter(r => r.courseId === course.id);
  const latestTrimester = getLatestTrimesterForCourse(courseResources);

  const handlePinClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    togglePinCourse(course.id);
  };

  const accentColor = normalizeCourseColor(course.color);

  return (
    <Link
      to={`/course/${course.id}`}
      className="glass-card glass-card-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5"
    >
      {/* Subtle radial top-left accent whisper */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-8 -top-8 h-24 w-24 rounded-full opacity-12 blur-2xl transition-opacity duration-300 group-hover:opacity-25"
        style={{
          background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <div className="mb-3 flex items-start justify-between gap-2.5">
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wide text-foreground">
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            {course.code}
          </span>

          <button
            onClick={handlePinClick}
            aria-label={isPinned ? 'Remove from Saved' : 'Save course'}
            aria-pressed={isPinned}
            title={isPinned ? 'Remove from Saved' : 'Save course'}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
              isPinned
                ? 'border-primary/35 bg-primary/14 text-primary hover:bg-primary/20'
                : 'glass-pill text-muted-foreground hover:border-primary/40 hover:text-primary'
            )}
          >
            <Bookmark className={cn('h-4 w-4', isPinned && 'fill-current')} />
          </button>
        </div>

        <h3 className="font-display text-base font-bold leading-snug tracking-tight text-card-foreground transition-colors group-hover:text-primary sm:text-lg">
          {course.title}
        </h3>
      </div>

      <div className="relative z-10 mt-5 flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
        <span className="truncate pr-2">
          {latestTrimester ? `Updated till ${latestTrimester}` : 'No resources yet'}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-foreground/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground dark:bg-white/[0.08]">
          <FileText className="h-3 w-3 text-muted-foreground" />
          <span>{courseResources.length}</span>
          <ArrowUpRight className="h-3 w-3 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </span>
      </div>
    </Link>
  );
};

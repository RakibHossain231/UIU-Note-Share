import React, { useState, useMemo, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Download,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  HelpCircle,
  FlaskConical,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useSidebar } from '../context/SidebarContext';
import { useNavigationTrail } from '../context/NavigationContext';
import { ResourceItem } from '../types';
import { CategoryScrollIcon } from '../components/CategoryScrollIcon';
import { PdfModalViewer } from '../components/PdfModalViewer';
import { BulkDownloadModal } from '../components/BulkDownloadModal';
import { EmptyState } from '../components/EmptyState';
import { RequestNoteModal } from '../components/RequestNoteModal';
import { PageSearchInput } from '../components/PageSearchInput';
import { StickyToolbar } from '../components/StickyToolbar';
import { ZipDownloadService, DownloadProgress } from '../services/zipDownloadService';
import { formatTrimesterCode, getLatestTrimesterForCourse, getTrimesterScore, detectNoteScope } from '../utils/trimesterHelper';
import { cn, normalizeCourseColor } from '@/lib/utils';

type CategoryKey =
  | 'handnote'
  | 'mid'
  | 'final'
  | 'ct'
  | 'assignment'
  | 'lab_report'
  | 'cheatsheet';

const CATEGORY_ORDER: CategoryKey[] = [
  'handnote',
  'mid',
  'final',
  'ct',
  'assignment',
  'lab_report',
  'cheatsheet'
];

export const isSolutionItem = (item: ResourceItem): boolean => {
  if (item.type === 'mid_solve' || item.type === 'final_solve' || item.type === 'ct_solve' || item.type === 'assignment_solve') {
    return true;
  }
  if (item.hasSolution) return true;
  const title = (item.title || '').toLowerCase();
  return title.includes('solve') || title.includes('solution') || title.includes('answer') || title.includes('soln');
};

export const isQuestionItem = (item: ResourceItem): boolean => {
  if (item.type === 'question_mid' || item.type === 'mid_question' || item.type === 'question_final' || item.type === 'final_question' || item.type === 'ct_question' || item.type === 'assignment_question') {
    return true;
  }
  const title = (item.title || '').toLowerCase();
  if (title.includes('question') || title.includes('ques') || title.includes('qp')) {
    return true;
  }
  return !isSolutionItem(item);
};

export const getCategoryForItem = (r: ResourceItem): CategoryKey => {
  if (r.type === 'lab_report') return 'lab_report';
  if (r.type === 'cheatsheet') return 'cheatsheet';
  if (r.type === 'handnote') return 'handnote';
  if (r.type === 'ct' || r.type === 'ct_question' || r.type === 'ct_solve') return 'ct';
  if (r.type === 'assignment' || r.type === 'assignment_question' || r.type === 'assignment_solve') return 'assignment';
  if (r.type === 'mid' || r.type === 'question_mid' || r.type === 'mid_question' || r.type === 'mid_solve') return 'mid';
  if (r.type === 'final' || r.type === 'question_final' || r.type === 'final_question' || r.type === 'final_solve') return 'final';

  if (r.ctNumber !== undefined && r.ctNumber !== null) return 'ct';
  if (r.assignmentNumber !== undefined && r.assignmentNumber !== null) return 'assignment';
  if (r.term === 'mid') return 'mid';
  if (r.term === 'final') return 'final';

  const title = (r.title || '').toLowerCase();
  if (/\blab\b|\breport\b/i.test(title)) return 'lab_report';
  if (/\bct\b|\bclass test\b/i.test(title)) return 'ct';
  if (/\bassign/i.test(title)) return 'assignment';
  if (/\bmid\b/i.test(title)) return 'mid';
  if (/\bfinal\b/i.test(title)) return 'final';
  if (/cheat|formula/i.test(title)) return 'cheatsheet';

  return 'handnote';
};

export const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { courses, resources, pinnedCourseIds, togglePinCourse } = useData();
  const { isCollapsed } = useSidebar();
  const { setNestedNodes, navigateBackOrTo } = useNavigationTrail();

  const [searchParams, setSearchParams] = useSearchParams();
  const catParam = searchParams.get('cat');
  const selectedCategory: CategoryKey | null =
    catParam && CATEGORY_ORDER.includes(catParam as CategoryKey)
      ? (catParam as CategoryKey)
      : null;
  const subFilter = selectedCategory ? searchParams.get('filter') || 'all' : 'all';

  const setSelectedCategory = useCallback(
    (cat: CategoryKey | null) => {
      if (cat === selectedCategory) return;
      if (cat) {
        setSearchParams({ cat });
      } else {
        setSearchParams({});
      }
    },
    [selectedCategory, setSearchParams]
  );

  const setSubFilter = useCallback(
    (filter: string) => {
      if (!selectedCategory || filter === subFilter) return;
      if (filter === 'all') {
        setSearchParams({ cat: selectedCategory });
      } else {
        setSearchParams({ cat: selectedCategory, filter });
      }
    },
    [selectedCategory, subFilter, setSearchParams]
  );

  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [resourceQuery, setResourceQuery] = useState<string>('');

  const [previewTabs, setPreviewTabs] = useState<ResourceItem[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [isViewerMinimized, setIsViewerMinimized] = useState<boolean>(false);

  React.useEffect(() => {
    setPreviewTabs([]);
    setActiveTabId(null);
    setIsViewerMinimized(false);
  }, [courseId]);

  const handleOpenPreview = (item: ResourceItem) => {
    setPreviewTabs(prev => {
      if (prev.some(t => t.id === item.id)) return prev;
      return [...prev, item];
    });
    setActiveTabId(item.id);
    setIsViewerMinimized(false);
  };

  const handleCloseTab = (id: string) => {
    setPreviewTabs(prev => {
      const next = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        const nextActive = next.length > 0 ? next[next.length - 1].id : null;
        setActiveTabId(nextActive);
        if (!nextActive) {
          setIsViewerMinimized(false);
        }
      }
      return next;
    });
  };

  const handleCloseAllPreview = () => {
    setPreviewTabs([]);
    setActiveTabId(null);
    setIsViewerMinimized(false);
  };

  const handleAddTabRequest = (currentActiveItem: ResourceItem) => {
    setIsViewerMinimized(true);
    setTimeout(() => {
      const cardEl = document.getElementById(`resource-item-${currentActiveItem.id}`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        cardEl.classList.add('ring-2', 'ring-primary', 'scale-[1.02]');
        setTimeout(() => {
          cardEl.classList.remove('ring-2', 'ring-primary', 'scale-[1.02]');
        }, 2500);
      }
    }, 150);
  };

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null);

  React.useEffect(() => {
    setResourceQuery('');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }, [selectedCategory]);

  // Esc steps back one level at a time inside the course when no overlay is open
  React.useEffect(() => {
    if (!selectedCategory) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (requestModalOpen || bulkModalOpen || (previewTabs.length > 0 && !isViewerMinimized)) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const basePath = `/course/${encodeURIComponent(courseId || '')}`;
      if (subFilter !== 'all') {
        navigateBackOrTo(`${basePath}?cat=${encodeURIComponent(selectedCategory)}`);
      } else {
        navigateBackOrTo(basePath);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [
    courseId,
    selectedCategory,
    subFilter,
    navigateBackOrTo,
    requestModalOpen,
    bulkModalOpen,
    previewTabs.length,
    isViewerMinimized,
  ]);

  // Sync nested category & sub-filter depth into the global PageRouteMap
  React.useEffect(() => {
    if (!selectedCategory) {
      setNestedNodes([]);
      return;
    }
    const labels: Record<CategoryKey, string> = {
      handnote: 'Handwritten Notes',
      mid: 'Mid Questions & Solves',
      final: 'Final Questions & Solves',
      ct: 'CT Questions & Solves',
      assignment: 'Assignments & Solves',
      lab_report: 'Lab Reports',
      cheatsheet: 'Cheat Sheets',
    };
    const subLabels: Record<string, string> = {
      question: 'Questions',
      solve: 'Solves',
      mid: 'Mid Term',
      final: 'Final Term',
      topicwise: 'Topicwise',
      full: 'Full Syllabus',
    };

    const basePath = `/course/${encodeURIComponent(courseId || '')}`;
    const nodes: Array<{ label: string; to?: string; onClick?: () => void }> = [
      {
        label: labels[selectedCategory],
        to: subFilter !== 'all' ? `${basePath}?cat=${encodeURIComponent(selectedCategory)}` : undefined,
      },
    ];

    if (subFilter !== 'all') {
      nodes.push({
        label: subLabels[subFilter] || subFilter.toUpperCase(),
      });
    }

    setNestedNodes(nodes, () => {
      navigateBackOrTo(basePath);
    });
    return () => setNestedNodes([]);
  }, [courseId, selectedCategory, subFilter, setNestedNodes, navigateBackOrTo]);

  const course = courses.find(
    c => c.id === courseId || c.code.toLowerCase().replace(/[\s-]/g, '') === (courseId || '').toLowerCase().replace(/[\s-]/g, '')
  );

  const isPinned = course ? pinnedCourseIds.includes(course.id) : false;
  const accentColor = normalizeCourseColor(course?.color);

  const courseResources = useMemo(() => {
    if (!course) return [];
    return resources.filter(r => r.courseId === course.id);
  }, [course, resources]);

  const latestTrimester = useMemo(() => {
    return getLatestTrimesterForCourse(courseResources);
  }, [courseResources]);

  const categoryData = useMemo(() => {
    const handnotes = courseResources.filter(r => getCategoryForItem(r) === 'handnote');
    const midItems = courseResources.filter(r => getCategoryForItem(r) === 'mid');
    const finalItems = courseResources.filter(r => getCategoryForItem(r) === 'final');
    const ctItems = courseResources.filter(r => getCategoryForItem(r) === 'ct');
    const assignmentItems = courseResources.filter(r => getCategoryForItem(r) === 'assignment');
    const labItems = courseResources.filter(r => getCategoryForItem(r) === 'lab_report');
    const cheatsheets = courseResources.filter(r => getCategoryForItem(r) === 'cheatsheet');

    return {
      handnote: {
        title: 'Handwritten Notes',
        badge: 'NOTE',
        count: handnotes.length,
        items: handnotes,
        questionCount: 0,
        solutionCount: 0,
        iconType: 'handnote' as const
      },
      mid: {
        title: 'Mid Questions & Solves',
        badge: 'MID',
        count: midItems.length,
        items: midItems,
        questionCount: midItems.filter(isQuestionItem).length,
        solutionCount: midItems.filter(isSolutionItem).length,
        iconType: 'question' as const
      },
      final: {
        title: 'Final Questions & Solves',
        badge: 'FINAL',
        count: finalItems.length,
        items: finalItems,
        questionCount: finalItems.filter(isQuestionItem).length,
        solutionCount: finalItems.filter(isSolutionItem).length,
        iconType: 'solution' as const
      },
      ct: {
        title: 'CT Questions & Solves',
        badge: 'CT',
        count: ctItems.length,
        items: ctItems,
        questionCount: ctItems.filter(isQuestionItem).length,
        solutionCount: ctItems.filter(isSolutionItem).length,
        iconType: 'ct' as const
      },
      assignment: {
        title: 'Assignments & Solves',
        badge: 'ASSIGN',
        count: assignmentItems.length,
        items: assignmentItems,
        questionCount: assignmentItems.filter(isQuestionItem).length,
        solutionCount: assignmentItems.filter(isSolutionItem).length,
        iconType: 'assignment' as const
      },
      lab_report: {
        title: 'Lab Reports & Manuals',
        badge: 'LAB',
        count: labItems.length,
        items: labItems,
        questionCount: 0,
        solutionCount: 0,
        iconType: 'lab_report' as const
      },
      cheatsheet: {
        title: 'Formula & Cheat Sheets',
        badge: 'CHEAT',
        count: cheatsheets.length,
        items: cheatsheets,
        questionCount: 0,
        solutionCount: 0,
        iconType: 'cheatsheet' as const
      }
    };
  }, [courseResources]);

  const visibleCategories = useMemo(() => {
    return CATEGORY_ORDER.filter(key => categoryData[key].count > 0);
  }, [categoryData]);

  const subFilterOptions = useMemo(() => {
    if (!selectedCategory) return [];
    const cat = categoryData[selectedCategory];
    if (cat.items.length === 0) return [];

    const options: { key: string; label: string; count: number }[] = [
      { key: 'all', label: 'All', count: cat.items.length }
    ];

    if (selectedCategory === 'handnote') {
      const scopes: Array<{ key: string; label: string }> = [
        { key: 'mid', label: 'Mid Term' },
        { key: 'final', label: 'Final Term' },
        { key: 'topicwise', label: 'Topicwise' },
        { key: 'full', label: 'Full Syllabus' },
      ];
      scopes.forEach(s => {
        const count = cat.items.filter(item => detectNoteScope(item) === s.key).length;
        if (count > 0) options.push({ key: s.key, label: s.label, count });
      });
    } else if (selectedCategory === 'mid' || selectedCategory === 'final' || selectedCategory === 'ct' || selectedCategory === 'assignment') {
      if (cat.questionCount > 0) options.push({ key: 'question', label: 'Questions', count: cat.questionCount });
      if (cat.solutionCount > 0) options.push({ key: 'solve', label: 'Solves', count: cat.solutionCount });
    }

    return options.length > 2 ? options : [];
  }, [selectedCategory, categoryData]);

  const activeItems = useMemo(() => {
    if (!selectedCategory) return [];
    let rawItems = [...categoryData[selectedCategory].items];

    if (subFilter !== 'all') {
      if (selectedCategory === 'handnote') {
        rawItems = rawItems.filter(item => detectNoteScope(item) === subFilter);
      } else if (subFilter === 'question') {
        rawItems = rawItems.filter(item => isQuestionItem(item));
      } else if (subFilter === 'solve') {
        rawItems = rawItems.filter(item => isSolutionItem(item));
      } else if (subFilter.startsWith('ct')) {
        const num = parseInt(subFilter.replace('ct', ''), 10);
        rawItems = rawItems.filter(item =>
          item.ctNumber === num ||
          new RegExp(`\\bct\\s*${num}\\b|\\bct-${num}\\b`, 'i').test(item.title || '')
        );
      } else if (subFilter.startsWith('a')) {
        const num = parseInt(subFilter.replace('a', ''), 10);
        rawItems = rawItems.filter(item =>
          item.assignmentNumber === num ||
          new RegExp(`\\bassign(ment)?\\s*${num}\\b|\\ba${num}\\b`, 'i').test(item.title || '')
        );
      }
    }

    if (resourceQuery.trim()) {
      const q = resourceQuery.trim().toLowerCase();
      rawItems = rawItems.filter(item =>
        (item.title || '').toLowerCase().includes(q) ||
        (item.trimesterCode || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.contributor?.name || '').toLowerCase().includes(q)
      );
    }

    return rawItems.sort((a, b) => {
      const scoreA = getTrimesterScore(a.trimesterCode || a.title);
      const scoreB = getTrimesterScore(b.trimesterCode || b.title);
      if (scoreA !== scoreB) {
        return sortOrder === 'newest' ? scoreB - scoreA : scoreA - scoreB;
      }
      return (b.uploadDate || '').localeCompare(a.uploadDate || '');
    });
  }, [selectedCategory, categoryData, subFilter, sortOrder, resourceQuery]);

  if (!course) {
    return (
      <div className="glass-panel mx-auto my-12 max-w-md space-y-4 rounded-3xl p-10 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground">Course Not Found</h2>
        <p className="text-sm text-muted-foreground">The requested course could not be located in our repository.</p>
        <Link to="/" className="btn-radial-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Courses</span>
        </Link>
      </div>
    );
  }

  const handleDownloadZip = async () => {
    if (activeItems.length === 0) return;
    setBulkModalOpen(true);
    try {
      const catTitle = selectedCategory ? categoryData[selectedCategory].title : 'resources';
      await ZipDownloadService.downloadResourcesAsZip(
        `${course.code}_${catTitle.replace(/\s+/g, '_')}`,
        activeItems,
        (prog) => setDownloadProgress(prog)
      );
    } catch (err) {
      console.error(err);
      setDownloadProgress({
        currentFile: 'Error packaging files',
        loaded: 0,
        total: activeItems.length,
        percentage: 0,
        status: 'error',
        errorMessage: 'Some files could not be downloaded due to CORS restrictions.'
      });
    }
  };

  return (
    <div className="relative min-h-[80vh] space-y-6 pb-24">
      {/* Compact Course Header Banner (with inline Save button) */}
      <div className="glass-elevated flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wide text-foreground">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
              {course.code}
            </span>
            <span className="text-xs text-muted-foreground">
              {latestTrimester ? `Updated till ${latestTrimester}` : 'No resources yet'}
            </span>
            <span aria-hidden className="text-muted-foreground">·</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {courseResources.length} {courseResources.length === 1 ? 'file' : 'files'}
            </span>
          </div>

          <h1 className="font-display text-xl font-bold leading-tight text-foreground sm:text-2xl">
            {course.title}
          </h1>
          {course.description && (
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {course.description}
            </p>
          )}
        </div>

        <button
          onClick={() => togglePinCourse(course.id)}
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors sm:self-center',
            isPinned
              ? 'border-primary/35 bg-primary/14 text-primary hover:bg-primary/20'
              : 'btn-radial-primary border-transparent'
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', isPinned && 'fill-current')} />
          <span>{isPinned ? 'Saved' : 'Save Course'}</span>
        </button>
      </div>

      {/* LEVEL 1: CATEGORY HUB */}
      {!selectedCategory && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Category
            </h2>
            <span className="glass-pill rounded-md px-2.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
              {visibleCategories.length} {visibleCategories.length === 1 ? 'section' : 'sections'}
            </span>
          </div>

          {visibleCategories.length === 0 ? (
            <EmptyState
              title="No resources uploaded yet"
              description="No resources have been added to this course yet. Request notes or share your handnotes, exam solves, lab reports, or CT questions."
              onRequestClick={() => setRequestModalOpen(true)}
            />
          ) : (
            <div
              className={
                isCollapsed
                  ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
              }
            >
              {visibleCategories.map((key) => {
                const cat = categoryData[key];
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedCategory(key)}
                    className="glass-card glass-card-hover group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-5 text-left"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <CategoryScrollIcon type={cat.iconType} className="h-11 w-11" />
                      <span className="glass-pill rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
                        {cat.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {cat.title}
                      </h3>
                      <div className="mt-3.5 flex items-center justify-between border-t border-border/40 pt-3 text-xs">
                        <span className="font-mono font-semibold text-muted-foreground tabular-nums">
                          {cat.count} {cat.count === 1 ? 'item' : 'items'} available
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* LEVEL 2: RESOURCE GRID */}
      {selectedCategory && (
        <div className="space-y-5">
          {/* Sticky Category Toolbar + Sub-Filters */}
          <StickyToolbar className="space-y-3 p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: accentColor }}
                  className="inline-block h-2.5 w-2.5 rounded-full"
                />
                <h2 className="font-display text-base font-bold text-foreground sm:text-lg">
                  {categoryData[selectedCategory].title}
                </h2>
                <span className="glass-pill rounded-md px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-primary">
                  {activeItems.length}
                </span>
              </div>

              <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:max-w-md">
                <PageSearchInput
                  value={resourceQuery}
                  onChange={setResourceQuery}
                  placeholder="Filter notes, trimester, contributor..."
                  ariaLabel="Filter resources"
                  className="min-w-[180px] flex-1"
                />
                <button
                  onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
                  className="glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
                </button>
              </div>
            </div>

            {subFilterOptions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border/35 pt-2.5">
                {subFilterOptions.map((opt) => {
                  const isActive = subFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => setSubFilter(opt.key)}
                      aria-pressed={isActive}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                        isActive
                          ? 'btn-radial-secondary text-secondary-foreground'
                          : 'glass-pill text-foreground hover:border-primary/40'
                      )}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={cn(
                          'rounded px-1.5 font-mono text-[11px] tabular-nums',
                          isActive ? 'bg-white/15 text-secondary-foreground' : 'bg-foreground/[0.07] text-muted-foreground dark:bg-white/[0.08]'
                        )}
                      >
                        {opt.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </StickyToolbar>

          {activeItems.length === 0 ? (
            <EmptyState
              categoryName={categoryData[selectedCategory].title}
              onRequestClick={() => setRequestModalOpen(true)}
            />
          ) : (
            <div
              className={
                isCollapsed
                  ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
                  : 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              }
            >
              {activeItems.map((item) => {
                const isSol = isSolutionItem(item);
                const codeBadge = item.trimesterCode
                  ? item.trimesterCode
                  : (item.type === 'ct' && item.ctNumber
                      ? `CT ${item.ctNumber}`
                      : (item.type === 'assignment' && item.assignmentNumber
                          ? `Assign ${item.assignmentNumber}`
                          : (item.type === 'handnote' ? 'NOTE' : (item.type === 'lab_report' ? 'LAB' : 'PDF'))));
                const readableSemester = item.trimesterCode ? formatTrimesterCode(item.trimesterCode) : '';
                const scope = detectNoteScope(item);

                return (
                  <div
                    key={item.id}
                    id={`resource-item-${item.id}`}
                    onClick={() => handleOpenPreview(item)}
                    className="glass-card glass-card-hover group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-4 text-left"
                  >
                    <div className="relative z-10">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="glass-pill rounded-md px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                          {codeBadge}
                        </span>

                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {item.type === 'ct' && item.ctNumber && (
                            <span className="rounded-md bg-muted/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                              CT {item.ctNumber}
                            </span>
                          )}

                          {item.type === 'assignment' && item.assignmentNumber && (
                            <span className="rounded-md bg-muted/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                              Assign {item.assignmentNumber}
                            </span>
                          )}

                          {selectedCategory === 'handnote' && (
                            <>
                              {scope === 'mid' && (
                                <span className="rounded-md bg-info/12 px-2 py-0.5 text-[10px] font-semibold text-info">
                                  Mid Term
                                </span>
                              )}
                              {scope === 'final' && (
                                <span className="rounded-md bg-muted/80 px-2 py-0.5 text-[10px] font-semibold text-foreground">
                                  Final Term
                                </span>
                              )}
                              {scope === 'topicwise' && (
                                <span className="rounded-md bg-tertiary/12 px-2 py-0.5 text-[10px] font-semibold text-tertiary">
                                  Topicwise
                                </span>
                              )}
                              {scope === 'full' && (
                                <span className="rounded-md bg-primary/12 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                  Full Syllabus
                                </span>
                              )}
                            </>
                          )}

                          {selectedCategory === 'lab_report' ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-tertiary/12 px-2 py-0.5 text-[10px] font-semibold text-tertiary">
                              <FlaskConical className="h-3 w-3" />
                              <span>Lab</span>
                            </span>
                          ) : selectedCategory !== 'handnote' && selectedCategory !== 'cheatsheet' && (
                            isSol ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-success/12 px-2 py-0.5 text-[10px] font-semibold text-success">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>Solve</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-md bg-info/12 px-2 py-0.5 text-[10px] font-semibold text-info">
                                <HelpCircle className="h-3 w-3" />
                                <span>Question</span>
                              </span>
                            )
                          )}
                        </div>
                      </div>

                      <h4 className="font-display line-clamp-2 text-sm font-bold leading-snug text-card-foreground transition-colors group-hover:text-primary sm:text-base">
                        {item.title || (readableSemester ? `${readableSemester} Note` : 'Resource Item')}
                      </h4>

                      {readableSemester && readableSemester !== 'General' && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span>{readableSemester}</span>
                        </p>
                      )}

                      {item.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="relative z-10 mt-4 flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                      <span className="max-w-[130px] truncate font-medium">
                        {item.contributor ? `By ${item.contributor.name}` : 'UIU Community'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                        <span>Read PDF</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeItems.length > 0 && (
            <div className={`fixed right-4 z-30 lg:right-6 ${isViewerMinimized && previewTabs.length > 0 ? 'bottom-44 lg:bottom-24' : 'bottom-24 lg:bottom-6'}`}>
              <button
                onClick={handleDownloadZip}
                className="btn-radial-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download all in ZIP</span>
              </button>
            </div>
          )}
        </div>
      )}

      <PdfModalViewer
        items={previewTabs}
        activeItemId={activeTabId}
        onSelectTab={(id) => setActiveTabId(id)}
        onCloseTab={handleCloseTab}
        onClose={handleCloseAllPreview}
        isMinimized={isViewerMinimized}
        onToggleMinimize={(min) => setIsViewerMinimized(min)}
        availableResources={courseResources}
        onOpenResource={handleOpenPreview}
        onAddTab={handleAddTabRequest}
      />

      <BulkDownloadModal
        isOpen={bulkModalOpen}
        progress={downloadProgress}
        onClose={() => setBulkModalOpen(false)}
      />

      <RequestNoteModal
        courseCode={course.code}
        courseTitle={course.title}
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
      />
    </div>
  );
};

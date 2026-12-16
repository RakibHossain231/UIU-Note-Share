import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  Mail,
  ExternalLink,
  PlusCircle,
} from 'lucide-react';
import { FacebookIcon, LinkedinIcon, GithubIcon } from '../components/SocialIcons';
import { useData } from '../context/DataContext';
import { useSidebar } from '../context/SidebarContext';
import { useNavigationTrail } from '../context/NavigationContext';
import { DepartmentFilter } from '../components/DepartmentFilter';
import { PageSearchInput } from '../components/PageSearchInput';
import { StickyToolbar } from '../components/StickyToolbar';
import { ContributeModal } from '../components/ContributeModal';

export const ContributorsPage: React.FC = () => {
  const { contributors, resources } = useData();
  const { isCollapsed } = useSidebar();
  const { setNestedNodes } = useNavigationTrail();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedDepartment = searchParams.get('dept') || 'All';

  const setSelectedDepartment = useCallback(
    (dept: string) => {
      if (dept.toLowerCase() === selectedDepartment.toLowerCase()) return;
      if (dept === 'All') {
        setSearchParams({});
      } else {
        setSearchParams({ dept });
      }
    },
    [selectedDepartment, setSearchParams]
  );

  useEffect(() => {
    setNestedNodes(selectedDepartment !== 'All' ? [{ label: selectedDepartment }] : []);
  }, [selectedDepartment, setNestedNodes]);

  const filteredContributors = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = contributors.filter(c => {
      if (selectedDepartment !== 'All' && c.department.toLowerCase() !== selectedDepartment.toLowerCase()) {
        return false;
      }
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          (c.batch || '').toLowerCase().includes(q)
        );
      }
      return true;
    });

    return list.sort((a, b) => {
      const aCount = Math.max(
        resources.filter(r => (r.contributor?.id && r.contributor.id === a.id) || (r.contributor?.name && a.name && r.contributor.name.trim().toLowerCase() === a.name.trim().toLowerCase())).length,
        a.contributionsCount || 0
      );
      const bCount = Math.max(
        resources.filter(r => (r.contributor?.id && r.contributor.id === b.id) || (r.contributor?.name && b.name && r.contributor.name.trim().toLowerCase() === b.name.trim().toLowerCase())).length,
        b.contributionsCount || 0
      );
      return bCount - aCount;
    });
  }, [contributors, resources, selectedDepartment, query]);

  const renderSocialIcon = (type?: string) => {
    switch (type) {
      case 'facebook': return <FacebookIcon className="h-4 w-4 text-info" />;
      case 'linkedin': return <LinkedinIcon className="h-4 w-4 text-tertiary" />;
      case 'github': return <GithubIcon className="h-4 w-4 text-foreground" />;
      case 'email': return <Mail className="h-4 w-4 text-primary" />;
      default: return <ExternalLink className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-5 pb-14">
      {/* Compact Header */}
      <section className="glass-elevated flex flex-col justify-between gap-3 rounded-2xl px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Wall of <span className="text-primary">Contributors</span>
            </h1>
            <p className="text-xs text-muted-foreground">
              Honoring UIU students who shared handnotes, exam solves &amp; CT questions
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsContributeModalOpen(true)}
          className="btn-radial-primary inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-lg px-4 py-2 text-xs font-semibold sm:self-auto"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>Submit Notes or Solves</span>
        </button>
      </section>

      {/* Sticky Single-Row Search + Department Dropdown */}
      <StickyToolbar className="p-3 sm:p-3.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <PageSearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search contributors by name, department, or batch..."
            ariaLabel="Search contributors"
            className="flex-1"
          />
          <DepartmentFilter
            mode="contributors"
            value={selectedDepartment}
            onChange={setSelectedDepartment}
          />
        </div>
      </StickyToolbar>

      {/* Contributors Grid */}
      {filteredContributors.length === 0 ? (
        <div className="glass-panel space-y-3 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {query ? `No contributors match "${query}".` : 'No contributors found for this department yet.'}
          </p>
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="btn-radial-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Clear search
            </button>
          ) : (
            <button
              onClick={() => setIsContributeModalOpen(true)}
              className="btn-radial-primary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Be the first to contribute</span>
            </button>
          )}
        </div>
      ) : (
        <div
          className={
            isCollapsed
              ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
          }
        >
          {filteredContributors.map((contrib) => {
            const contribNotes = resources.filter(r =>
              (r.contributor?.id && r.contributor.id === contrib.id) ||
              (r.contributor?.name && contrib.name && r.contributor.name.trim().toLowerCase() === contrib.name.trim().toLowerCase())
            );
            const totalShared = Math.max(contribNotes.length, contrib.contributionsCount || 0);

            return (
              <div
                key={contrib.id}
                className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="mb-3.5 flex items-start justify-between gap-3">
                    {contrib.avatarUrl ? (
                      <img
                        src={contrib.avatarUrl}
                        alt={contrib.name}
                        className="h-14 w-14 rounded-full border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/12 font-display text-lg font-bold text-primary">
                        {contrib.name.charAt(0)}
                      </div>
                    )}

                    {contrib.socialUrl && (
                      <a
                        href={contrib.socialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="glass-pill flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:border-primary/40"
                        title="Connect Profile"
                      >
                        {renderSocialIcon(contrib.socialType)}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display truncate text-base font-bold leading-snug text-card-foreground">
                      {contrib.name}
                    </h3>
                    <Award className="h-4 w-4 shrink-0 text-primary" aria-label="Verified contributor" />
                  </div>

                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="glass-pill rounded-md px-2 py-0.5 text-xs font-semibold text-foreground">
                      {contrib.department}
                    </span>
                    {contrib.batch && (
                      <span className="font-mono text-xs text-muted-foreground">
                        {contrib.batch}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border/40 pt-3 text-xs">
                  <span className="text-muted-foreground">Shared resources</span>
                  <span className="rounded-md bg-primary/12 px-2.5 py-0.5 font-mono font-semibold tabular-nums text-primary">
                    {totalShared} {totalShared === 1 ? 'Resource' : 'Resources'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ContributeModal
        isOpen={isContributeModalOpen}
        onClose={() => setIsContributeModalOpen(false)}
      />
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Bookmark,
  Eye,
  Download,
  Sparkles,
  UploadCloud,
  FileText,
  Layers,
  Users,
  ShieldCheck,
  MessageSquarePlus,
  AlertCircle,
  ChevronDown,
  GraduationCap,
  PenLine,
  HelpCircle,
  Tag,
  Moon,
  Zap,
  HeartHandshake,
  AlertTriangle,
  Keyboard,
} from 'lucide-react';
import { ContributeModal } from '../components/ContributeModal';
import { StickyToolbar } from '../components/StickyToolbar';
import { useNavigationTrail } from '../context/NavigationContext';
import { KEYBOARD_SHORTCUTS, ShortcutCategory } from '../data/shortcuts';
import { cn } from '@/lib/utils';

type GuideTab = 'student' | 'contributor' | 'shortcuts' | 'faq';

export const HowToUsePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (() => {
    const t = searchParams.get('tab');
    if (t === 'contributor' || t === 'shortcuts' || t === 'faq') return t;
    return 'student';
  })();

  const [activeTab, setActiveTab] = useState<GuideTab>(initialTab);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { setNestedNodes } = useNavigationTrail();

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'student' || t === 'contributor' || t === 'shortcuts' || t === 'faq') {
      setActiveTab(t);
    } else {
      setActiveTab('student');
    }
  }, [searchParams]);

  const selectTab = (tab: GuideTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    if (tab === 'student') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  useEffect(() => {
    const labels: Record<GuideTab, string> = {
      student: 'For Students',
      contributor: 'For Contributors',
      shortcuts: 'Keyboard Shortcuts',
      faq: 'FAQs',
    };
    setNestedNodes([{ label: labels[activeTab] }]);
  }, [activeTab, setNestedNodes]);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const studentSteps = [
    {
      num: '01',
      icon: Search,
      title: 'Search & Filter Courses',
      body: 'Type your course code (e.g. CSE 2118, MATH 1101) or course title into the search bar, or pick your department and trimester to filter immediately.',
      tipIcon: Search,
      tip: 'Supports course codes, full titles, and abbreviations like AOOP or SPL.',
    },
    {
      num: '02',
      icon: Bookmark,
      title: 'Save Current Courses',
      body: 'Taking 3 or 4 courses this trimester? Tap the Bookmark button on any course card to collect your active subjects on the Saved page.',
      tipIcon: Bookmark,
      tip: 'Unsaving a course asks for confirmation so you never remove one by mistake.',
    },
    {
      num: '03',
      icon: Layers,
      title: 'Browse Organized Categories',
      body: 'Inside any course, open Handwritten Notes, Mid Solves, Final Solves, CT Questions, Lab Reports, or Assignments sorted by trimester code.',
      tipIcon: Tag,
      tip: 'Look for the Solve badge on exam cards to find complete answer scripts quickly.',
    },
    {
      num: '04',
      icon: Eye,
      title: 'Read In-App (No Redirects)',
      body: 'Click any resource to read PDFs, documents, or images inside the built-in multi-tab reader with zoom, rotation, split view, and fullscreen.',
      tipIcon: Moon,
      tip: 'Collapse the sidebar (Ctrl+B) while reading for an ultra-wide study viewport.',
    },
    {
      num: '05',
      icon: Download,
      title: 'Fast 1-Click Download',
      body: 'Download individual files with contributor attribution, or use Download all in ZIP to package an entire category in one bundle.',
      tipIcon: Zap,
      tip: 'Zero ads, zero countdown timers, and zero popups — direct downloads only.',
    },
    {
      num: '06',
      icon: MessageSquarePlus,
      title: 'Request Missing Notes',
      body: 'Cannot find a midterm solve or class test? Click Request Notes inside the course so seniors and contributors can fulfill it.',
      tipIcon: HeartHandshake,
      tip: 'Community contributors actively review and upload requested materials.',
    },
  ];

  const contributorSteps = [
    {
      num: '01',
      icon: FileText,
      title: 'Scan & Prepare Notes',
      body: 'Take clear, upright photos of your handwritten notes or exam papers using Adobe Scan or CamScanner, and export as one clean PDF.',
      tipIcon: Sparkles,
      tip: 'Keep pages upright and ordered (Page 1, 2, 3...) for smooth reading.',
    },
    {
      num: '02',
      icon: UploadCloud,
      title: 'Submit Form & Drive Link',
      body: 'Click Contribute Notes, pick your course and trimester (e.g. 241, 242), and paste your Google Drive link or upload the PDF directly.',
      tipIcon: AlertTriangle,
      tip: 'Set Google Drive access to "Anyone with the link can view" before submitting.',
    },
    {
      num: '03',
      icon: ShieldCheck,
      title: 'Verification & Recognition',
      body: 'Admins quickly review your submission. Once approved, it goes live immediately and your profile appears on the Wall of Contributors.',
      tipIcon: Tag,
      tip: 'Your name is watermarked cleanly in the footer of every downloaded PDF.',
    },
  ];

  const faqs = [
    {
      q: 'Do I need an account or login to read or share notes?',
      a: 'No. UIU Note Share is 100% free and open. No account registration or login is required to browse, read, download, or contribute notes.'
    },
    {
      q: 'How does the "Save Course" feature work?',
      a: 'Clicking the Bookmark icon on any course card saves it locally to your personal list. Unsaving always asks for confirmation so you do not remove an active course accidentally.'
    },
    {
      q: 'Will my raw Google Drive link be exposed to other students?',
      a: 'No. Your Google Drive URL stays protected. Students view notes inside the built-in reader and download watermarked files without raw Drive links being shown.'
    },
    {
      q: 'Which departments can I share notes for?',
      a: 'All UIU departments are supported — CSE, Data Science, EEE, BBA, Civil, Pharmacy, BGE, and general education courses.'
    },
    {
      q: 'How long does it take for a submitted note to be approved?',
      a: 'The admin team usually reviews and approves submissions within a few hours. Once approved, the note appears live in the course and on the Wall of Contributors.'
    },
    {
      q: 'Will my name be stamped on the downloaded PDFs?',
      a: 'Yes. Each downloaded page automatically displays a clean footer watermark: "UIU Note Share · Contributed by [Your Name]".'
    }
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Sticky Compact Horizontal Header + Tab Switcher */}
      <StickyToolbar className="flex flex-col justify-between gap-3 px-4 py-3.5 lg:flex-row lg:items-center lg:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              How to Use <span className="text-primary">UIU Note Share</span>
            </h1>
            <p className="text-xs text-muted-foreground">
              Quick guide for students, contributors, and common questions
            </p>
          </div>
        </div>

        <div className="glass-pill inline-flex flex-wrap items-center gap-1 self-start rounded-xl p-1 lg:self-auto">
          <button
            onClick={() => selectTab('student')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'student'
                ? 'btn-radial-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Students</span>
          </button>

          <button
            onClick={() => selectTab('contributor')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'contributor'
                ? 'btn-radial-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <PenLine className="h-3.5 w-3.5" />
            <span>Contributors</span>
          </button>

          <button
            onClick={() => selectTab('shortcuts')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'shortcuts'
                ? 'btn-radial-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>Shortcuts</span>
          </button>

          <button
            onClick={() => selectTab('faq')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'faq'
                ? 'btn-radial-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>FAQs</span>
          </button>
        </div>
      </StickyToolbar>

      {/* TAB 1: FOR STUDENTS */}
      {activeTab === 'student' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {studentSteps.map((step) => {
              const Icon = step.icon;
              const TipIcon = step.tipIcon;
              return (
                <div
                  key={step.num}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="glass-pill rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                        Step {step.num}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-card-foreground">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {step.body}
                    </p>
                  </div>

                  <div className="mt-4 flex items-start gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                    <TipIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{step.tip}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/"
              className="btn-radial-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <Layers className="h-4 w-4" />
              <span>Explore All Courses</span>
            </Link>

            <Link
              to="/contributors"
              className="glass-pill inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
            >
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Wall of Contributors</span>
            </Link>
          </div>
        </section>
      )}

      {/* TAB 2: FOR CONTRIBUTORS */}
      {activeTab === 'contributor' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {contributorSteps.map((step) => {
              const Icon = step.icon;
              const TipIcon = step.tipIcon;
              return (
                <div
                  key={step.num}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="glass-pill rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
                        Step {step.num}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-card-foreground">{step.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {step.body}
                    </p>
                  </div>

                  <div className="mt-4 flex items-start gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                    <TipIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                    <span>{step.tip}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="glass-panel space-y-2.5 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <AlertCircle className="h-4 w-4 text-warning" />
              <span>How to share your Google Drive link correctly</span>
            </div>

            <ol className="list-inside list-decimal space-y-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              <li>In Google Drive, right-click on the PDF file and select <strong className="text-foreground">Share</strong>.</li>
              <li>Under <strong className="text-foreground">General Access</strong>, change <em>Restricted</em> to <strong className="text-foreground">Anyone with the link</strong>.</li>
              <li>Keep the role as <strong className="text-foreground">Viewer</strong> so your original file cannot be edited.</li>
              <li>Click <strong className="text-foreground">Copy link</strong> and paste it into the submission form.</li>
            </ol>
          </div>

          <div className="glass-elevated flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">
                Ready to help your fellow UIUans?
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Share a note or solve today to get credited on every download and on the Wall of Contributors.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                onClick={() => setIsContributeModalOpen(true)}
                className="btn-radial-primary inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                <UploadCloud className="h-4 w-4" />
                <span>Submit Notes</span>
              </button>
              <Link
                to="/contributors"
                className="glass-pill inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 sm:text-sm"
              >
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Contributors</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: KEYBOARD SHORTCUTS DIRECTORY */}
      {activeTab === 'shortcuts' && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(
            [
              ['Navigation', 'Interface'],
              ['Quick Jump', 'Search & Actions'],
            ] as ShortcutCategory[][]
          ).map((columnCategories, colIdx) => (
            <div key={colIdx} className="glass-card flex flex-col gap-5 rounded-2xl p-5">
              {columnCategories.map((category) => (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                    <Keyboard className="h-3.5 w-3.5 text-primary" />
                    <h2 className="font-display text-sm font-bold text-card-foreground">{category}</h2>
                  </div>
                  <ul className="divide-y divide-border/40">
                    {KEYBOARD_SHORTCUTS.filter((s) => s.category === category).map((item) => (
                      <li
                        key={`${category}-${item.description}`}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
                      >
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
              ))}
            </div>
          ))}
        </section>
      )}

      {/* TAB 4: FAQs */}
      {activeTab === 'faq' && (
        <section className="mx-auto max-w-3xl">
          <div className="glass-panel divide-y divide-border/40 overflow-hidden rounded-2xl">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index}>
                  <button
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-foreground/[0.03] dark:hover:bg-white/[0.03]"
                  >
                    <span className="font-display text-sm font-semibold text-card-foreground sm:text-base">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                        isOpen && 'rotate-180 text-primary'
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div className="bg-foreground/[0.025] px-5 py-3.5 text-xs leading-relaxed text-muted-foreground dark:bg-white/[0.025] sm:text-sm">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <ContributeModal
        isOpen={isContributeModalOpen}
        onClose={() => setIsContributeModalOpen(false)}
      />
    </div>
  );
};

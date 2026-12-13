import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import {
  X,
  Download,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Moon,
  Sun,
  RotateCw,
  Award,
  Loader2,
  RefreshCw,
  Minus,
  ChevronUp,
  SquareSplitHorizontal,
  Layers,
  ArrowLeftRight,
  Plus,
} from 'lucide-react';
import { ResourceItem } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useSidebar } from '../context/SidebarContext';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { downloadResourceWithWatermark, triggerDirectDownload } from '../services/pdfWatermarkService';
import { cn } from '@/lib/utils';

export interface PdfModalViewerProps {
  item?: ResourceItem | null;
  items?: ResourceItem[];
  activeItemId?: string | null;
  onSelectTab?: (id: string) => void;
  onCloseTab?: (id: string) => void;
  onClose?: () => void;
  isMinimized?: boolean;
  onToggleMinimize?: (minimized: boolean) => void;
  availableResources?: ResourceItem[];
  onOpenResource?: (item: ResourceItem) => void;
  onAddTab?: (item: ResourceItem) => void;
}

const getFileType = (url: string, title?: string): 'image' | 'doc' | 'pdf' => {
  const cleanUrl = (url || '').split('?')[0].toLowerCase();
  const cleanTitle = (title || '').toLowerCase();

  const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.bmp', '.avif'];
  const docExtensions = ['.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.rtf', '.odt', '.txt', '.csv'];

  if (imageExtensions.some(ext => cleanUrl.endsWith(ext) || cleanTitle.endsWith(ext))) {
    return 'image';
  }

  if (docExtensions.some(ext => cleanUrl.endsWith(ext) || cleanTitle.endsWith(ext))) {
    return 'doc';
  }

  if (url.includes('docs.google.com/document') || url.includes('docs.google.com/presentation') || url.includes('docs.google.com/spreadsheets')) {
    return 'doc';
  }

  return 'pdf';
};

const getImageSrc = (url: string) => {
  if (!url) return '';
  if (url.includes('drive.google.com')) {
    const matchD = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (matchD && matchD[1]) {
      return `https://lh3.googleusercontent.com/d/${matchD[1]}`;
    }
    const matchId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (matchId && matchId[1]) {
      return `https://lh3.googleusercontent.com/d/${matchId[1]}`;
    }
  }
  return url;
};

const getEmbedUrl = (url: string) => {
  if (!url) return '';

  if (url.includes('docs.google.com/document/d/')) {
    const matchDoc = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (matchDoc && matchDoc[1]) {
      return `https://docs.google.com/document/d/${matchDoc[1]}/preview`;
    }
  }

  if (url.includes('docs.google.com/spreadsheets/d/')) {
    const matchSheet = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (matchSheet && matchSheet[1]) {
      return `https://docs.google.com/spreadsheets/d/${matchSheet[1]}/preview`;
    }
  }

  if (url.includes('docs.google.com/presentation/d/')) {
    const matchSlide = url.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (matchSlide && matchSlide[1]) {
      return `https://docs.google.com/presentation/d/${matchSlide[1]}/preview`;
    }
  }

  if (url.includes('drive.google.com')) {
    const matchD = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (matchD && matchD[1]) {
      return `https://drive.google.com/file/d/${matchD[1]}/preview`;
    }
    const matchId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (matchId && matchId[1]) {
      return `https://drive.google.com/file/d/${matchId[1]}/preview`;
    }
    return url.replace(/\/view(\?.*)?$/, '/preview').replace(/\/edit(\?.*)?$/, '/preview');
  }

  if (url.includes('docs.google.com/viewer')) {
    return url;
  }

  const cleanUrl = url.split('?')[0].toLowerCase();
  if (
    cleanUrl.endsWith('.docx') || cleanUrl.endsWith('.doc') ||
    cleanUrl.endsWith('.pptx') || cleanUrl.endsWith('.ppt') ||
    cleanUrl.endsWith('.xlsx') || cleanUrl.endsWith('.xls')
  ) {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
  }

  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
};

const getDirectDownloadUrl = (url: string) => {
  if (!url) return '';

  if (url.includes('docs.google.com/document/d/')) {
    const matchDoc = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (matchDoc && matchDoc[1]) {
      return `https://docs.google.com/document/d/${matchDoc[1]}/export?format=docx`;
    }
  }

  if (url.includes('docs.google.com/spreadsheets/d/')) {
    const matchSheet = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (matchSheet && matchSheet[1]) {
      return `https://docs.google.com/spreadsheets/d/${matchSheet[1]}/export?format=xlsx`;
    }
  }

  if (url.includes('docs.google.com/presentation/d/')) {
    const matchSlide = url.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (matchSlide && matchSlide[1]) {
      return `https://docs.google.com/presentation/d/${matchSlide[1]}/export/pptx`;
    }
  }

  if (url.includes('drive.google.com')) {
    const matchD = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (matchD && matchD[1]) {
      return `https://drive.google.com/uc?export=download&id=${matchD[1]}`;
    }
    const matchId = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (matchId && matchId[1]) {
      return `https://drive.google.com/uc?export=download&id=${matchId[1]}`;
    }
  }

  return url;
};

const getItemBadge = (item: ResourceItem) => {
  const type = item.type;
  if (type === 'question_mid' || type === 'mid_question') return { label: 'Mid Ques', color: 'bg-info/15 text-info' };
  if (type === 'mid_solve') return { label: 'Mid Solve', color: 'bg-success/15 text-success' };
  if (type === 'question_final' || type === 'final_question') return { label: 'Final Ques', color: 'bg-secondary/15 text-secondary' };
  if (type === 'final_solve') return { label: 'Final Solve', color: 'bg-success/15 text-success' };
  if (type === 'handnote') return { label: 'Note', color: 'bg-primary/15 text-primary' };
  if (type === 'ct') return { label: `CT ${item.ctNumber || '1'}`, color: 'bg-tertiary/15 text-tertiary' };
  if (type === 'assignment') return { label: `Assign ${item.assignmentNumber || '1'}`, color: 'bg-warning/15 text-warning' };
  if (type === 'lab_report') return { label: 'Lab', color: 'bg-tertiary/15 text-tertiary' };
  return { label: 'PDF', color: 'bg-muted/70 text-foreground' };
};

interface TabSettings {
  zoom: number;
  rotation: number;
  darkInvert: boolean;
}

const ZoomViewport: React.FC<{
  zoom: number;
  rotation: number;
  mode: 'image' | 'embed';
  children: React.ReactNode;
}> = ({ zoom, rotation, mode, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const centre = useRef({ x: 0.5, y: 0.5 });
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const factor = zoom / 100;
  const boxW = size.w * factor;
  const isEmbed = mode === 'embed';
  const boxH = isEmbed ? size.h : size.h * factor;
  const rotated = rotation % 180 !== 0;
  const sizerW = rotated ? boxH : boxW;
  const sizerH = rotated ? boxW : boxH;

  const handleScroll = () => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth) centre.current.x = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    if (el.scrollHeight > el.clientHeight) centre.current.y = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) centre.current.x = 0.5;
    if (el.scrollHeight <= el.clientHeight) centre.current.y = 0.5;
    el.scrollLeft = centre.current.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = centre.current.y * el.scrollHeight - el.clientHeight / 2;
  }, [sizerW, sizerH]);

  return (
    <div ref={ref} onScroll={handleScroll} className="flex h-full w-full overflow-auto">
      <div className="relative m-auto shrink-0" style={{ width: sizerW, height: sizerH }}>
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: boxW,
            height: boxH,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`
          }}
        >
          {isEmbed ? (
            <div
              className="relative"
              style={{
                width: size.w,
                height: size.h / factor,
                transform: `scale(${factor})`,
                transformOrigin: '0 0'
              }}
            >
              {children}
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
};

export const PdfModalViewer: React.FC<PdfModalViewerProps> = ({
  item,
  items,
  activeItemId,
  onSelectTab,
  onCloseTab,
  onClose,
  isMinimized = false,
  onToggleMinimize,
  availableResources = [],
  onOpenResource,
  onAddTab
}) => {
  const currentItems = useMemo(() => {
    if (items && items.length > 0) return items;
    if (item) return [item];
    return [];
  }, [items, item]);

  const activeItem = useMemo(() => {
    if (currentItems.length === 0) return null;
    if (activeItemId) {
      const found = currentItems.find(t => t.id === activeItemId);
      if (found) return found;
    }
    return currentItems[0];
  }, [currentItems, activeItemId]);

  const { isDark, toggleTheme } = useTheme();
  const { isCollapsed } = useSidebar();
  const [tabSettings, setTabSettings] = useState<Record<string, TabSettings>>({});

  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [focusedPane, setFocusedPane] = useState<'left' | 'right'>('left');
  const [secondTabId, setSecondTabId] = useState<string | null>(null);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [iframeKeyMap, setIframeKeyMap] = useState<Record<string, number>>({});
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadProgressText, setDownloadProgressText] = useState<string>('');

  // Pane refs & Ctrl+Wheel Zoom state
  const leftPaneRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);
  const [isCtrlDown, setIsCtrlDown] = useState<boolean>(false);
  const [hoveredPane, setHoveredPane] = useState<'left' | 'right'>('left');
  const [zoomIndicator, setZoomIndicator] = useState<{ docId: string; zoom: number; visible: boolean } | null>(null);

  useEffect(() => {
    if (!zoomIndicator?.visible) return;
    const timer = setTimeout(() => {
      setZoomIndicator(prev => (prev ? { ...prev, visible: false } : null));
    }, 1200);
    return () => clearTimeout(timer);
  }, [zoomIndicator]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.ctrlKey) setIsCtrlDown(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' || !e.ctrlKey) setIsCtrlDown(false);
    };
    const onBlur = () => setIsCtrlDown(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (isSplitView) {
      if (!secondTabId || secondTabId === activeItem?.id || !currentItems.some(t => t.id === secondTabId)) {
        const otherTab = currentItems.find(t => t.id !== activeItem?.id);
        if (otherTab) {
          setSecondTabId(otherTab.id);
        }
      }
    }
  }, [isSplitView, activeItem, currentItems, secondTabId]);

  const secondItem = useMemo(() => {
    if (!isSplitView) return null;
    return currentItems.find(t => t.id === secondTabId) || null;
  }, [isSplitView, currentItems, secondTabId]);

  const focusedItem = useMemo(() => {
    if (!isSplitView || focusedPane === 'left') return activeItem;
    return secondItem || activeItem;
  }, [isSplitView, focusedPane, activeItem, secondItem]);

  const getSettingsFor = (id: string): TabSettings => {
    return tabSettings[id] || { zoom: 100, rotation: 0, darkInvert: false };
  };

  const updateSettingFor = (id: string, partial: Partial<TabSettings>) => {
    setTabSettings(prev => ({
      ...prev,
      [id]: {
        ...(prev[id] || { zoom: 100, rotation: 0, darkInvert: false }),
        ...partial
      }
    }));
  };

  // Native non-passive wheel listener for smooth Ctrl + Scroll zooming
  useEffect(() => {
    const handlePaneWheel = (e: WheelEvent, targetItem: ResourceItem | null) => {
      if (!targetItem || !e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 10 : -10;
      const currentZoom = getSettingsFor(targetItem.id).zoom;
      const nextZoom = Math.min(300, Math.max(50, currentZoom + delta));
      updateSettingFor(targetItem.id, { zoom: nextZoom });
      setZoomIndicator({ docId: targetItem.id, zoom: nextZoom, visible: true });
    };

    const leftEl = leftPaneRef.current;
    const rightEl = rightPaneRef.current;
    const container = document.getElementById('pdf-viewer-container');

    const onLeftWheel = (e: WheelEvent) => handlePaneWheel(e, activeItem);
    const onRightWheel = (e: WheelEvent) => handlePaneWheel(e, secondItem || activeItem);
    const onContainerWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      const targetDoc = isSplitView && hoveredPane === 'right' && secondItem ? secondItem : activeItem;
      handlePaneWheel(e, targetDoc);
    };

    if (leftEl) leftEl.addEventListener('wheel', onLeftWheel, { passive: false });
    if (rightEl) rightEl.addEventListener('wheel', onRightWheel, { passive: false });
    if (container) container.addEventListener('wheel', onContainerWheel, { passive: false });

    return () => {
      if (leftEl) leftEl.removeEventListener('wheel', onLeftWheel);
      if (rightEl) rightEl.removeEventListener('wheel', onRightWheel);
      if (container) container.removeEventListener('wheel', onContainerWheel);
    };
  }, [activeItem, secondItem, isSplitView, hoveredPane, tabSettings]);

  const hasItems = currentItems.length > 0;
  useEffect(() => {
    if (!hasItems || isMinimized) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [hasItems, isMinimized]);

  useEffect(() => {
    if (!isSplitView) setFocusedPane('left');
  }, [isSplitView]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleMinimize = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (err) {
        console.error(err);
      }
      setIsFullscreen(false);
    }
    onToggleMinimize?.(true);
  };

  const handleCloseViewer = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (err) {
        console.error(err);
      }
      setIsFullscreen(false);
    }
    onClose?.();
  };

  const handlePlusClick = async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (err) {
        console.error(err);
      }
      setIsFullscreen(false);
    }
    if (activeItem && onAddTab) {
      onAddTab(activeItem);
    } else {
      handleMinimize();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isMinimized && !document.fullscreenElement) {
        onToggleMinimize?.(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMinimized, onToggleMinimize]);

  if (currentItems.length === 0 || !activeItem) {
    return null;
  }

  // FLOATING BOTTOM DOCK WHEN MINIMIZED
  if (isMinimized) {
    return (
      <div
        className="glass-panel-strong fixed bottom-24 right-4 z-50 flex cursor-pointer items-center gap-3 rounded-xl py-2 pl-2.5 pr-3 transition-colors hover:border-primary/40 lg:bottom-6 lg:right-6"
        onClick={() => onToggleMinimize?.(false)}
      >
        <div className="flex items-center gap-2.5">
          <span className="radial-orb-accent inline-flex h-8 items-center gap-1 rounded-lg px-2.5 font-mono text-xs font-bold text-white">
            <Layers className="h-3.5 w-3.5" />
            <span>{currentItems.length}</span>
          </span>
          <div className="max-w-[190px] truncate text-left sm:max-w-[240px]">
            <p className="truncate text-xs font-semibold text-foreground">
              {activeItem.title}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {currentItems.length > 1 ? `${currentItems.length} notes open · Tap to expand` : 'Tap to expand PDF reader'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 border-l border-border/50 pl-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onToggleMinimize?.(false)}
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-primary"
            title="Expand Viewer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            onClick={() => onClose?.()}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-primary/14 hover:text-primary"
            title="Close All Notes"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const focusedSettings = focusedItem ? getSettingsFor(focusedItem.id) : { zoom: 100, rotation: 0, darkInvert: false };

  const handleDownload = async (itemToDownload: ResourceItem) => {
    if (isDownloading) return;
    const fType = getFileType(itemToDownload.fileUrl, itemToDownload.title);

    if (fType !== 'pdf') {
      const downloadUrl = getDirectDownloadUrl(itemToDownload.fileUrl);
      const fileName = itemToDownload.title.trim();
      triggerDirectDownload(downloadUrl, fileName);
      return;
    }

    setIsDownloading(true);
    setDownloadProgressText('Preparing...');

    try {
      await downloadResourceWithWatermark(itemToDownload, (status) => {
        if (status === 'fetching') {
          setDownloadProgressText('Fetching PDF...');
        } else if (status === 'watermarking') {
          setDownloadProgressText('Adding Watermark...');
        } else {
          setDownloadProgressText('');
        }
      });
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloading(false);
      setDownloadProgressText('');
    }
  };

  const toggleFullscreen = () => {
    const el = document.getElementById('pdf-viewer-container');
    if (!document.fullscreenElement) {
      el?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const unopenResources = availableResources.filter(r => !currentItems.some(ci => ci.id === r.id));

  const openInSecondPane = (resource: ResourceItem) => {
    const keepActive = activeItem.id;
    setSecondTabId(resource.id);
    onOpenResource?.(resource);
    onSelectTab?.(keepActive);
  };

  const embeddedPreview = (docItem: ResourceItem, iframeKey: number, embedUrl: string, settings: TabSettings) => (
    <ZoomViewport zoom={settings.zoom} rotation={settings.rotation} mode="embed">
      <iframe
        key={iframeKey}
        src={embedUrl}
        title={docItem.title}
        onLoad={() => setLoadingMap(prev => ({ ...prev, [docItem.id]: false }))}
        className="h-full w-full border-0 bg-white"
        allow="autoplay"
        loading="lazy"
      />

      {/* Protective Shield Blocker for Google Drive popup */}
      <div
        className="pointer-events-auto absolute right-2 top-2 z-20 flex h-10 w-10 cursor-default select-none items-center justify-center rounded-full border border-white/15 bg-[#0D1324]/90 shadow-lg backdrop-blur-md sm:right-2.5 sm:top-2.5 sm:h-11 sm:w-11"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        title="UIU Note Share Reader"
      >
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary">UIU</span>
      </div>
    </ZoomViewport>
  );

  const renderDocumentPane = (docItem: ResourceItem, paneType: 'left' | 'right') => {
    const isThisFocused = isSplitView && focusedPane === paneType;
    const settings = getSettingsFor(docItem.id);
    const fType = getFileType(docItem.fileUrl, docItem.title);
    const isLoading = loadingMap[docItem.id] !== false;
    const iframeKey = iframeKeyMap[docItem.id] || 0;
    const embedUrl = getEmbedUrl(docItem.fileUrl);
    const imageSrc = getImageSrc(docItem.fileUrl);

    return (
      <div
        key={docItem.id}
        ref={paneType === 'left' ? leftPaneRef : rightPaneRef}
        onClick={() => setFocusedPane(paneType)}
        onMouseEnter={() => setHoveredPane(paneType)}
        onMouseMove={(e) => {
          if (e.ctrlKey && !isCtrlDown) setIsCtrlDown(true);
          else if (!e.ctrlKey && isCtrlDown) setIsCtrlDown(false);
        }}
        className={cn(
          'relative flex h-full flex-1 flex-col overflow-hidden bg-[#070A14] transition-opacity duration-150',
          isSplitView && (isThisFocused ? 'ring-2 ring-inset ring-primary' : 'opacity-90')
        )}
      >
        {isCtrlDown && (
          <div
            className="absolute inset-0 z-30 cursor-zoom-in bg-transparent"
            onMouseMove={(e) => {
              if (!e.ctrlKey) setIsCtrlDown(false);
            }}
          />
        )}

        {zoomIndicator?.visible && zoomIndicator.docId === docItem.id && (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/85 px-3.5 py-1.5 font-mono text-xs font-bold text-white backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-primary">{zoomIndicator.zoom}%</span>
            <span className="font-sans text-[10px] font-medium text-slate-400">Ctrl + Scroll</span>
          </div>
        )}
        {isSplitView && (
          <div className="z-20 flex items-center justify-between border-b border-white/10 bg-[#0F162A]/90 px-3 py-1.5 text-xs backdrop-blur-md">
            <div className="flex items-center gap-2 truncate">
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                  isThisFocused
                    ? 'btn-radial-primary text-primary-foreground'
                    : 'bg-white/10 text-slate-300'
                )}
              >
                {`Pane ${paneType === 'left' ? '1' : '2'}${isThisFocused ? ' · Active' : ''}`}
              </span>
              <span className="truncate text-[11px] font-semibold text-slate-100">
                {docItem.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {paneType === 'right' && currentItems.length > 1 && (
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <span className="hidden text-[10px] text-slate-400 sm:inline">Compare:</span>
                  <select
                    value={secondTabId || ''}
                    onChange={(e) => setSecondTabId(e.target.value)}
                    className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100 focus:border-primary focus:outline-none"
                  >
                    {currentItems.filter(t => t.id !== activeItem.id).map(t => (
                      <option key={t.id} value={t.id} className="bg-[#0F162A] text-white">
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isSplitView && currentItems.length > 1 && paneType === 'right' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (secondItem) {
                      const temp = activeItem.id;
                      onSelectTab?.(secondItem.id);
                      setSecondTabId(temp);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-slate-100 transition-colors hover:border-primary/60"
                  title="Swap Left and Right Panes"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>Swap</span>
                </button>
              )}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#070A14]/85 backdrop-blur-sm">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-xs font-semibold text-slate-100">
              Loading {docItem.title}...
            </p>
          </div>
        )}

        <div className="relative min-h-0 w-full flex-1 overflow-hidden">
          {fType === 'image' ? (
            <ZoomViewport zoom={settings.zoom} rotation={settings.rotation} mode="image">
              <img
                key={iframeKey}
                src={imageSrc}
                alt={docItem.title}
                onLoad={() => setLoadingMap(prev => ({ ...prev, [docItem.id]: false }))}
                onError={() => setLoadingMap(prev => ({ ...prev, [docItem.id]: false }))}
                className="h-full w-full select-none object-contain"
                draggable={false}
              />
            </ZoomViewport>
          ) : fType === 'pdf' ? (
            <PdfCanvasViewer
              key={iframeKey}
              fileUrl={docItem.fileUrl}
              zoom={settings.zoom}
              rotation={settings.rotation}
              onReady={() => setLoadingMap(prev => ({ ...prev, [docItem.id]: false }))}
              fallback={embeddedPreview(docItem, iframeKey, embedUrl, settings)}
            />
          ) : (
            embeddedPreview(docItem, iframeKey, embedUrl, settings)
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 !mt-0 flex bg-background/85 backdrop-blur-2xl transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:inset-y-3 lg:right-3 lg:z-30 lg:rounded-2xl',
        isCollapsed ? 'lg:left-[92px]' : 'lg:left-[276px]'
      )}
    >
      <div
        id="pdf-viewer-container"
        className="glass-panel-strong relative flex h-full w-full flex-col overflow-hidden lg:rounded-2xl"
      >
        {/* 1. TOP TAB BAR */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-border/50 bg-background/40 px-3 pt-2 backdrop-blur-xl">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
            {currentItems.map((tab) => {
              const isActive = tab.id === activeItem.id;
              const badge = getItemBadge(tab);
              const isFocusedTab =
                (isActive && (!isSplitView || focusedPane === 'left')) ||
                (isSplitView && secondItem?.id === tab.id && focusedPane === 'right');

              return (
                <div
                  key={tab.id}
                  onClick={() => {
                    if (isSplitView && focusedPane === 'right') {
                      if (tab.id === activeItem.id) {
                        setFocusedPane('left');
                      } else {
                        setSecondTabId(tab.id);
                      }
                    } else {
                      onSelectTab?.(tab.id);
                    }
                  }}
                  className={cn(
                    'group relative flex cursor-pointer select-none items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-all',
                    isFocusedTab
                      ? 'border-primary/50 bg-surface/80 text-foreground shadow-sm dark:bg-white/10'
                      : isSplitView && (tab.id === activeItem.id || tab.id === secondItem?.id)
                        ? 'border-secondary/40 bg-secondary/10 text-foreground'
                        : 'border-transparent bg-transparent text-muted-foreground hover:bg-foreground/5 hover:text-foreground dark:hover:bg-white/5'
                  )}
                >
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badge.color}`}>
                    {badge.label}
                  </span>
                  <span className="max-w-[130px] truncate sm:max-w-[180px]">
                    {tab.title}
                  </span>
                  {isSplitView && (
                    tab.id === activeItem.id ? (
                      <span className="rounded-full bg-primary/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-primary">
                        P1
                      </span>
                    ) : tab.id === secondItem?.id ? (
                      <span className="rounded-full bg-tertiary/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-tertiary">
                        P2
                      </span>
                    ) : null
                  )}

                  {currentItems.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab?.(tab.id);
                      }}
                      className="rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-primary/14 hover:text-primary"
                      title="Close tab"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handlePlusClick}
              className="glass-pill ml-1 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-dashed px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-primary/10"
              title="Add another note to compare (e.g. Question and Solve side-by-side)"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Note</span>
            </button>
          </div>

          <div className="hidden shrink-0 items-center pb-1.5 pr-1 sm:flex">
            <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
              {currentItems.length} {currentItems.length === 1 ? 'Tab' : 'Tabs'}
            </span>
          </div>
        </div>

        {/* 2. CONTROLS TOOLBAR */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-background/30 px-3 py-2 backdrop-blur-xl sm:px-4">
          <div className="flex max-w-sm items-center gap-2 truncate sm:max-w-md">
            <h3 className="font-display truncate text-xs font-bold text-foreground sm:text-sm">
              {focusedItem?.title}
            </h3>
            {focusedItem?.contributor && (
              <span className="hidden items-center gap-1 text-[11px] text-muted-foreground md:inline-flex">
                <span>·</span>
                <Award className="h-3 w-3 text-primary" />
                <span className="truncate">{focusedItem.contributor.name}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              onClick={() => setIsSplitView(!isSplitView)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                isSplitView
                  ? 'btn-radial-secondary text-secondary-foreground'
                  : 'glass-pill text-foreground hover:border-primary/40'
              )}
              title="Compare two notes side by side"
            >
              <SquareSplitHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isSplitView ? 'Split On' : 'Split View'}</span>
            </button>

            <div className="mx-0.5 h-4 w-px bg-border/50" />

            <button
              onClick={(e) => toggleTheme(e)}
              data-theme-toggle="true"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={() => {
                if (focusedItem) {
                  updateSettingFor(focusedItem.id, { rotation: (focusedSettings.rotation + 90) % 360 });
                }
              }}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              title="Rotate 90 degrees"
            >
              <RotateCw className="h-4 w-4" />
            </button>

            <div className="glass-pill flex items-center rounded-full p-0.5">
              <button
                onClick={() => {
                  if (focusedItem) {
                    updateSettingFor(focusedItem.id, { zoom: Math.max(50, focusedSettings.zoom - 25) });
                  }
                }}
                className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (focusedItem) {
                    updateSettingFor(focusedItem.id, { zoom: 100 });
                    setZoomIndicator({ docId: focusedItem.id, zoom: 100, visible: true });
                  }
                }}
                className="min-w-10 cursor-pointer px-1.5 text-center font-mono text-[11px] font-semibold tabular-nums text-foreground transition-colors hover:text-primary"
                title="Click to reset zoom to 100% (or use Ctrl + Scroll)"
              >
                {focusedSettings.zoom}%
              </button>
              <button
                onClick={() => {
                  if (focusedItem) {
                    updateSettingFor(focusedItem.id, { zoom: Math.min(300, focusedSettings.zoom + 25) });
                  }
                }}
                className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              onClick={() => {
                if (focusedItem) {
                  setLoadingMap(prev => ({ ...prev, [focusedItem.id]: true }));
                  setIframeKeyMap(prev => ({ ...prev, [focusedItem.id]: (prev[focusedItem.id] || 0) + 1 }));
                }
              }}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              title="Reload Document"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            <button
              onClick={toggleFullscreen}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <div className="mx-0.5 h-4 w-px bg-border/50" />

            <button
              onClick={() => focusedItem && handleDownload(focusedItem)}
              disabled={isDownloading}
              className="btn-radial-primary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
              title="Download with watermark"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="hidden md:inline">{downloadProgressText || 'Downloading...'}</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Download</span>
                </>
              )}
            </button>

            <button
              onClick={handleMinimize}
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              title="Minimize to Floating Bar"
            >
              <Minus className="h-4 w-4" />
            </button>

            <button
              onClick={handleCloseViewer}
              className="modal-close-btn h-8 w-8"
              title="Close Viewer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3. MAIN VIEWER CONTENT AREA */}
        <div className="relative flex h-full w-full flex-1 flex-col overflow-hidden bg-[#070A14] md:flex-row">
          {renderDocumentPane(activeItem, 'left')}

          {isSplitView && (
            secondItem ? (
              renderDocumentPane(secondItem, 'right')
            ) : (
              <div className="flex h-full flex-1 flex-col items-center justify-center overflow-y-auto border-l border-white/10 bg-[#0D1324] p-6 text-center">
                <div className="radial-orb-accent mb-3 flex h-12 w-12 items-center justify-center rounded-full text-white">
                  <SquareSplitHorizontal className="h-6 w-6" />
                </div>
                <h4 className="font-display mb-1 text-sm font-bold text-slate-100">
                  Split View Comparison
                </h4>
                {unopenResources.length > 0 ? (
                  <>
                    <p className="mb-4 max-w-xs text-xs text-slate-400">
                      Pick another note to view it side by side.
                    </p>
                    <div className="max-h-60 w-full max-w-sm space-y-2 overflow-y-auto text-left">
                      {unopenResources.map(r => (
                        <button
                          key={r.id}
                          onClick={() => openInSecondPane(r)}
                          className="w-full truncate rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition-all hover:border-primary/60 hover:bg-white/10"
                        >
                          {r.title}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="max-w-xs text-xs text-slate-400">
                    There are no other notes in this course to compare with.
                  </p>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Download,
  Eye,
  Cloud,
  HardDrive,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { ResourceItem } from '../types';
import { ContributorBadge } from './ContributorBadge';
import { downloadResourceWithWatermark } from '../services/pdfWatermarkService';

interface NoteCardProps {
  item: ResourceItem;
  onPreview: (item: ResourceItem) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ item, onPreview }) => {
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const isDrive = item.storageType === 'drive' || item.fileUrl.includes('drive.google.com');

  const getTypeLabel = () => {
    switch (item.type) {
      case 'handnote': return 'Handwritten Note';
      case 'mid':
      case 'question_mid': return 'Mid Questions & Solves';
      case 'final':
      case 'question_final': return 'Final Questions & Solves';
      case 'ct': return `Class Test (CT-${item.ctNumber || '1'})`;
      case 'assignment': return `Assignment ${item.assignmentNumber || '1'}`;
      case 'lab_report': return 'Lab Report';
      case 'cheatsheet': return 'Formula & Cheat Sheet';
      default: return 'Resource';
    }
  };

  const getTypeBadgeClass = () => {
    switch (item.type) {
      case 'handnote': return 'border-primary/30 bg-primary/15 text-primary';
      case 'mid':
      case 'question_mid': return 'border-info/30 bg-info/15 text-info';
      case 'final':
      case 'question_final': return 'border-secondary/30 bg-secondary/15 text-secondary';
      case 'ct': return 'border-tertiary/30 bg-tertiary/15 text-tertiary';
      case 'assignment': return 'border-warning/30 bg-warning/15 text-warning';
      case 'lab_report': return 'border-tertiary/30 bg-tertiary/15 text-tertiary';
      case 'cheatsheet': return 'border-border/50 bg-muted/60 text-foreground';
      default: return 'border-border/50 bg-muted/60 text-muted-foreground';
    }
  };

  return (
    <div className="glass-card glass-card-hover flex flex-col justify-between rounded-3xl p-5">
      {/* Top Header */}
      <div onClick={() => onPreview(item)} className="group cursor-pointer">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md ${getTypeBadgeClass()}`}>
              {getTypeLabel()}
            </span>
            {item.trimesterCode && (
              <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground">
                Trim {item.trimesterCode}
              </span>
            )}
            {item.hasSolution && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Solved</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {isDrive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-tertiary/15 px-2.5 py-0.5 font-medium text-tertiary">
                <HardDrive className="h-3 w-3" />
                <span>Drive</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-info/15 px-2.5 py-0.5 font-medium text-info">
                <Cloud className="h-3 w-3" />
                <span>R2</span>
              </span>
            )}
            {item.fileSize && <span className="font-mono">· {item.fileSize}</span>}
          </div>
        </div>

        <h4 className="font-display text-base font-bold leading-snug text-card-foreground transition-colors group-hover:text-primary">
          {item.title}
        </h4>

        {item.description && (
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-5 space-y-3 border-t border-border/40 pt-3.5">
        <ContributorBadge contributor={item.contributor} />

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => onPreview(item)}
            className="btn-radial-primary flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Open in Reader</span>
          </button>

          <button
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isDownloading) return;
              setIsDownloading(true);
              try {
                await downloadResourceWithWatermark(item);
              } catch (err) {
                console.error('Download error:', err);
              } finally {
                setIsDownloading(false);
              }
            }}
            disabled={isDownloading}
            className="glass-pill flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-foreground transition-all hover:border-primary/40 hover:text-primary disabled:opacity-50"
            title="Download PDF with UIU Note Share watermark"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Preparing...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

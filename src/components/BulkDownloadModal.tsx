import React from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import { DownloadProgress } from '../services/zipDownloadService';

interface BulkDownloadModalProps {
  progress: DownloadProgress | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BulkDownloadModal: React.FC<BulkDownloadModalProps> = ({ progress, isOpen, onClose }) => {
  if (!isOpen || !progress) return null;

  const isComplete = progress.status === 'complete';
  const isError = progress.status === 'error';

  return createPortal(
    <div className="overlay-scrim fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="glass-panel-strong relative w-full max-w-md rounded-2xl p-6">
        {(isComplete || isError) && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="modal-close-btn absolute right-4 top-4 h-8 w-8"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12">
            {isComplete ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : isError ? (
              <AlertCircle className="h-5 w-5 text-error" />
            ) : (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            )}
          </div>
          <div className="pr-8">
            <h3 className="font-display text-base font-bold text-card-foreground">
              {isComplete ? 'ZIP Bundle Ready' : isError ? 'Download Error' : 'Packaging ZIP Archive'}
            </h3>
            <p className="text-xs text-muted-foreground">
              {isComplete
                ? 'Your download has started automatically.'
                : isError
                  ? progress.errorMessage || 'Some files could not be downloaded.'
                  : 'Compressing resources in your browser...'}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-border/40 pt-4">
          <div className="flex justify-between text-xs font-semibold">
            <span className="max-w-[240px] truncate text-muted-foreground">{progress.currentFile}</span>
            <span className="font-mono font-bold tabular-nums text-primary">{progress.percentage}%</span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-foreground/10 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          <div className="flex justify-between pt-1 text-[11px] text-muted-foreground">
            <span className="font-mono tabular-nums">Files: {progress.loaded} / {progress.total}</span>
            <span>Client-side ZIP</span>
          </div>
        </div>

        {(isComplete || isError) && (
          <div className="mt-5">
            <button
              type="button"
              onClick={onClose}
              className="btn-radial-primary w-full rounded-lg py-2 text-xs font-semibold sm:text-sm"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

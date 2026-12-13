import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BookmarkMinus, X } from 'lucide-react';
import { Course } from '../types';

interface UnsaveConfirmModalProps {
  course: Course | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const UnsaveConfirmModal: React.FC<UnsaveConfirmModalProps> = ({
  course,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onCancel]);

  if (!course) return null;

  return createPortal(
    <div
      className="overlay-scrim fixed inset-0 z-[110] flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="unsave-dialog-title"
        aria-describedby="unsave-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong relative w-full max-w-sm rounded-2xl p-6"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel"
          className="modal-close-btn absolute right-4 top-4 h-8 w-8"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error/12 text-error">
            <BookmarkMinus className="h-5 w-5" />
          </div>
          <div>
            <h3 id="unsave-dialog-title" className="font-display text-base font-bold text-foreground">
              Remove from Saved?
            </h3>
            <p className="font-mono text-xs text-muted-foreground">{course.code}</p>
          </div>
        </div>

        <p id="unsave-dialog-desc" className="text-sm leading-relaxed text-muted-foreground">
          Unsave <strong className="font-semibold text-foreground">{course.title}</strong>? You can bookmark it again anytime.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/40 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="glass-pill rounded-lg px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
          >
            Keep Saved
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-error px-4 py-2 text-xs font-semibold text-error-foreground transition-opacity hover:opacity-90"
          >
            Yes, Remove
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

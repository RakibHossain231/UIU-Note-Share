import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, CheckCircle2, BookOpen } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ResourceType } from '../types';

interface RequestNoteModalProps {
  courseCode: string;
  courseTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export const RequestNoteModal: React.FC<RequestNoteModalProps> = ({
  courseCode,
  courseTitle,
  isOpen,
  onClose,
}) => {
  const { addNoteRequest } = useData();
  const [requestedBy, setRequestedBy] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('handnote');
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedBy.trim()) return;

    addNoteRequest({
      courseCode,
      courseTitle,
      resourceType,
      requestedBy,
      contactInfo,
      notes
    });

    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 2000);
  };

  const inputClass =
    'glass-input w-full rounded-lg px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20';

  const labelClass = 'mb-1 block text-[11px] font-semibold text-muted-foreground';

  return createPortal(
    <div
      className="overlay-scrim fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong relative w-full max-w-xl rounded-2xl p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="modal-close-btn absolute right-4 top-4 h-8 w-8"
        >
          <X className="h-4 w-4" />
        </button>

        {isSubmitted ? (
          <div className="space-y-3 py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="font-display text-lg font-bold text-card-foreground">
              Request Submitted
            </h3>
            <p className="mx-auto max-w-xs text-xs text-muted-foreground">
              Noted for {courseCode}. Contributors will prioritize it soon.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center gap-3 border-b border-border/40 pb-3.5 pr-10">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/14 text-primary">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-card-foreground">
                  Request Note or Solve
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                  {courseCode} · {courseTitle}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className={labelClass}>Resource Type</label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as ResourceType)}
                  className={inputClass}
                >
                  <option value="handnote">Handwritten Notes</option>
                  <option value="question_mid">Mid Term Question &amp; Solve</option>
                  <option value="question_final">Final Exam Question &amp; Solve</option>
                  <option value="ct">Class Test (CT)</option>
                  <option value="assignment">Assignment</option>
                  <option value="lab_report">Lab Report</option>
                  <option value="cheatsheet">Cheat Sheet</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Shakil (Trim 4)"
                    value={requestedBy}
                    onChange={(e) => setRequestedBy(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Contact (optional)</label>
                  <input
                    type="text"
                    placeholder="Email or FB link"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Topics needed</label>
                <textarea
                  rows={2}
                  placeholder="Chapter or exam trimester..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border/40 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="glass-pill rounded-lg px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-radial-primary inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

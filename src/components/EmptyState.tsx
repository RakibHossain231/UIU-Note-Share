import React from 'react';
import { FileQuestion, Sparkles, Send } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onRequestClick: () => void;
  categoryName?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No resources uploaded yet',
  description = 'Be the first to share notes, exam solves, or CT questions for this section.',
  onRequestClick,
  categoryName
}) => {
  return (
    <div className="glass-panel my-6 flex flex-col items-center justify-center rounded-3xl p-8 text-center sm:p-12">
      <div className="radial-orb-accent mb-4 flex h-14 w-14 items-center justify-center rounded-full text-white">
        <FileQuestion className="h-7 w-7" />
      </div>

      <h4 className="font-display text-lg font-bold text-foreground">
        {title} {categoryName ? `in ${categoryName}` : ''}
      </h4>

      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onRequestClick}
          className="btn-radial-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
        >
          <Send className="h-4 w-4" />
          <span>Request notes for this course</span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span>Have these notes? Submit them to get featured on the Wall of Contributors.</span>
      </div>
    </div>
  );
};

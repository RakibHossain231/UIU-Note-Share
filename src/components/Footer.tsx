import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mx-auto mt-6 w-full max-w-[1680px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-between gap-2 border-t border-border/40 py-3.5 text-xs text-muted-foreground sm:flex-row">
        <p className="flex items-center gap-1.5">
          <span className="font-semibold text-foreground/85">UIU Note Share</span>
          <span aria-hidden>·</span>
          <span>© {new Date().getFullYear()}</span>
        </p>

        <div className="flex items-center gap-3">
          <Link
            to="/how-to-use?tab=shortcuts"
            className="transition-colors hover:text-primary"
          >
            Shortcuts
          </Link>
          <span aria-hidden className="text-border">·</span>
          <Link
            to="/about"
            className="transition-colors hover:text-primary"
          >
            About Creators
          </Link>
          <Link
            to="/admin"
            className="rounded-md p-1 text-muted-foreground/50 transition-colors hover:text-foreground"
            title="Admin Portal (Ctrl+Shift+A)"
            aria-label="Admin Portal"
          >
            <Lock className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
};

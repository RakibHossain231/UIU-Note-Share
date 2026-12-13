import React from 'react';
import {
  BookOpen,
  HelpCircle,
  FileCheck2,
  Target,
  CheckCircle2,
  ClipboardList,
  ClipboardCheck,
  FlaskConical,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryScrollIconProps {
  type:
    | 'question'
    | 'solution'
    | 'handnote'
    | 'ct'
    | 'ct_solve'
    | 'assignment'
    | 'assignment_solve'
    | 'lab_report'
    | 'cheatsheet';
  color?: string;
  className?: string;
}

export const CategoryScrollIcon: React.FC<CategoryScrollIconProps> = ({
  type,
  className = 'h-11 w-11',
}) => {
  const Icon = (() => {
    switch (type) {
      case 'handnote':
        return BookOpen;
      case 'question':
        return HelpCircle;
      case 'solution':
        return FileCheck2;
      case 'ct':
        return Target;
      case 'ct_solve':
        return CheckCircle2;
      case 'assignment':
        return ClipboardList;
      case 'assignment_solve':
        return ClipboardCheck;
      case 'lab_report':
        return FlaskConical;
      case 'cheatsheet':
      default:
        return Zap;
    }
  })();

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-xl bg-primary/12 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground',
        className
      )}
    >
      <Icon className="h-5 w-5" />
    </div>
  );
};

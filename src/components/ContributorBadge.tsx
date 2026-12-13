import React from 'react';
import { Contributor } from '../types';
import { Award, ExternalLink, Mail } from 'lucide-react';
import { FacebookIcon, LinkedinIcon, GithubIcon } from './SocialIcons';

interface ContributorBadgeProps {
  contributor?: Contributor;
  compact?: boolean;
}

export const ContributorBadge: React.FC<ContributorBadgeProps> = ({ contributor, compact = false }) => {
  if (!contributor) return null;

  const renderSocialIcon = () => {
    switch (contributor.socialType) {
      case 'facebook': return <FacebookIcon className="h-3.5 w-3.5 text-info" />;
      case 'linkedin': return <LinkedinIcon className="h-3.5 w-3.5 text-tertiary" />;
      case 'github': return <GithubIcon className="h-3.5 w-3.5 text-foreground" />;
      case 'email': return <Mail className="h-3.5 w-3.5 text-primary" />;
      default: return <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />;
    }
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Award className="h-3.5 w-3.5 text-primary" />
        <span>
          By <strong className="font-semibold text-foreground">{contributor.name}</strong>
        </span>
        {contributor.socialUrl && (
          <a
            href={contributor.socialUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full p-1 transition-colors hover:bg-foreground/10"
            title={`Connect with ${contributor.name}`}
          >
            {renderSocialIcon()}
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        {contributor.avatarUrl ? (
          <img
            src={contributor.avatarUrl}
            alt={contributor.name}
            className="h-7 w-7 shrink-0 rounded-full border border-white/30 object-cover shadow-sm"
          />
        ) : (
          <div className="radial-orb-accent flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white">
            {contributor.name.charAt(0)}
          </div>
        )}

        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">By</span>
          <span className="truncate font-semibold text-foreground">
            {contributor.name}
          </span>
          {contributor.department && (
            <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {contributor.department} {contributor.batch ? `'${contributor.batch.replace(/batch\s*/i, '')}` : ''}
            </span>
          )}
        </div>
      </div>

      {contributor.socialUrl && (
        <a
          href={contributor.socialUrl}
          target="_blank"
          rel="noreferrer"
          className="glass-pill shrink-0 rounded-full p-1.5 text-muted-foreground transition-all hover:border-primary/40 hover:text-primary"
          title={`Visit ${contributor.name}'s profile`}
        >
          {renderSocialIcon()}
        </a>
      )}
    </div>
  );
};

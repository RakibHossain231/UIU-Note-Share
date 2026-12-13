import React from "react";
import {
  Mail,
  HardDrive,
  ShieldCheck,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import {
  FacebookIcon,
  LinkedinIcon,
  GithubIcon,
} from "../components/SocialIcons";
import { useData } from "../context/DataContext";
import { CO_CREATORS } from "../data/coCreators";

interface CreatorCardProps {
  role: string;
  name: string;
  department: string;
  batch: string;
  avatarUrl: string;
  fallbackAvatar?: string;
  bio: string;
  githubUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  email: string;
  mailLabel: string;
  primary?: boolean;
}

const CreatorCard: React.FC<CreatorCardProps> = ({
  role,
  name,
  department,
  batch,
  avatarUrl,
  fallbackAvatar,
  bio,
  githubUrl,
  facebookUrl,
  linkedinUrl,
  email,
  mailLabel,
  primary = false,
}) => {
  const Heading = primary ? "h1" : "h2";

  return (
    <section className="glass-elevated relative overflow-hidden rounded-2xl p-6 sm:p-8">
      <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
        {/* Clean Portrait */}
        <div className="shrink-0">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface text-2xl font-bold text-primary sm:h-32 sm:w-32">
              <img
                src={avatarUrl}
                alt={name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  if (fallbackAvatar && img.src !== fallbackAvatar) {
                    img.src = fallbackAvatar;
                  } else {
                    img.style.visibility = "hidden";
                  }
                }}
              />
            </div>
        </div>

        {/* Bio & Details */}
        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="btn-radial-secondary rounded-md px-2.5 py-0.5 text-xs font-semibold">
              {role}
            </span>
            <span className="glass-pill inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-medium text-foreground">
              <GraduationCap className="h-3.5 w-3.5 text-primary" />
              <span>
                {department}, UIU ({batch})
              </span>
            </span>
          </div>

          <Heading className="font-display text-2xl font-bold text-card-foreground sm:text-3xl">
            {name}
          </Heading>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {bio}
          </p>

          {primary && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              <strong className="font-semibold text-foreground">UIU Note Share</strong> is an open-access,
              community-supported initiative designed to preserve academic
              notes, CT questions, and verified exam solves for future
              generations of UIU students.
            </p>
          )}

          {/* Social Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-border/40 pt-4 sm:justify-start">
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
            >
              <FacebookIcon className="h-3.5 w-3.5 text-info" />
              <span>Facebook</span>
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
            >
              <LinkedinIcon className="h-3.5 w-3.5 text-tertiary" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`mailto:${email}`}
              className={
                primary
                  ? "btn-radial-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
                  : "glass-pill inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40"
              }
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{mailLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export const AboutPage: React.FC = () => {
  const { creatorProfile } = useData();

  return (
    <div className="w-full space-y-6 pb-14">
      <CreatorCard
        primary
        role="Creator"
        name={creatorProfile.name}
        department={creatorProfile.department}
        batch={creatorProfile.batch}
        avatarUrl={
          creatorProfile.avatarUrl || "https://github.com/RakibHossain231.png"
        }
        fallbackAvatar="https://github.com/RakibHossain231.png"
        bio={
          creatorProfile.bio ||
          "Hello fellow UIUans! I am an undergraduate student from the Department of CSE at United International University (UIU), Batch 231. I built UIU Note Share to ensure no student ever has to struggle or beg in Messenger groups the night before an exam for class notes or question solutions."
        }
        githubUrl={
          creatorProfile.githubUrl || "https://github.com/RakibHossain231"
        }
        facebookUrl={
          creatorProfile.facebookUrl ||
          "https://www.facebook.com/RakibHossain231"
        }
        linkedinUrl={
          creatorProfile.linkedinUrl ||
          "https://www.linkedin.com/in/rakibhossain231"
        }
        email={creatorProfile.email || "rakibhossain0308@yahoo.com"}
        mailLabel="Yahoo Mail"
      />

      {CO_CREATORS.map((co) => (
        <CreatorCard
          key={co.email}
          {...co}
          department={creatorProfile.department}
          batch={creatorProfile.batch}
          bio="Hello fellow UIUans! I'm a co-creator of UIU Note Share, and I work on bringing new features to the platform. I try to make it as easy to use as possible for every student. I also work on the UI, so that finding and reading notes feels simple and smooth."
        />
      ))}

      {/* Architectural Vision */}
      <section className="space-y-5 pt-2">
        <div className="px-1">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Why &amp; How UIU Note Share Works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="glass-card glass-card-hover space-y-2.5 rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <HardDrive className="h-5 w-5" />
            </div>
            <h3 className="font-display text-sm font-bold text-card-foreground">
              Effortless Google Drive Storage
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Upload notes directly to your personal Google Drive and share the
              link. Zero complicated bucket setups, 100% free forever.
            </p>
          </div>

          <div className="glass-card glass-card-hover space-y-2.5 rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-display text-sm font-bold text-card-foreground">
              Instant In-App PDF Reader
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Study notes, question papers, and solutions directly inside the
              browser with zero unwanted automatic downloads or clutter.
            </p>
          </div>

          <div className="glass-card glass-card-hover space-y-2.5 rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display text-sm font-bold text-card-foreground">
              Community Contributor Attribution
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every peer who donates their handwritten notes or verified
              question solve receives honorable recognition on our Wall of
              Contributors.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

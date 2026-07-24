import React from "react";

/** Content-shaped placeholders — prefer over full-page spinners. */
export function DashboardSkeleton({ variant = "desktop" }) {
  const isMobile = variant === "mobile";
  return (
    <div
      className={isMobile ? "m-stack-lg w-full animate-pulse" : "space-y-8 w-full animate-pulse"}
      aria-hidden="true"
    >
      <div
        className={
          isMobile
            ? "m-card bg-brand-sage-tint/60 border border-[#DAECB8]/40 h-40"
            : "bg-brand-sage-tint/60 rounded-[1.875em] border border-[#DAECB8]/40 h-48"
        }
      />
      <div className="space-y-3">
        <div className="h-4 w-40 bg-brand-dark/10 rounded" />
        <div
          className={
            isMobile
              ? "grid grid-cols-2 gap-3"
              : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5"
          }
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-[1.25em] bg-white/80 border border-brand-form-border/30 h-36" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function CourseDetailSkeleton() {
  return (
    <div className="app-shell py-10 space-y-6 animate-pulse" aria-hidden="true">
      <div className="h-8 w-2/3 max-w-md bg-brand-dark/10 rounded" />
      <div className="h-4 w-1/2 max-w-sm bg-brand-dark/10 rounded" />
      <div className="h-48 rounded-[1.5em] bg-white/80 border border-brand-form-border/30" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-xl bg-white/70 border border-brand-form-border/25" />
        ))}
      </div>
    </div>
  );
}

export function LessonSkeleton() {
  return (
    <div className="app-shell py-10 space-y-6 animate-pulse" aria-hidden="true">
      <div className="aspect-video w-full rounded-2xl bg-brand-dark/10" />
      <div className="h-6 w-1/2 bg-brand-dark/10 rounded" />
      <div className="h-4 w-3/4 bg-brand-dark/10 rounded" />
      <div className="h-24 rounded-xl bg-white/70 border border-brand-form-border/25" />
    </div>
  );
}

export function CommunitiesSkeleton({ variant = "desktop" }) {
  const isMobile = variant === "mobile";
  return (
    <div
      className={
        isMobile
          ? "grid grid-cols-1 gap-4 animate-pulse"
          : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse"
      }
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="rounded-[1.5em] bg-white/80 border border-brand-form-border/30 h-52" />
      ))}
    </div>
  );
}

export function LiveClassesSkeleton() {
  return (
    <div className="w-full space-y-4 animate-pulse" aria-hidden="true">
      <div className="h-40 rounded-[1.5em] bg-white/80 border border-brand-form-border/30" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-white/70 border border-brand-form-border/25" />
        ))}
      </div>
    </div>
  );
}

export function ProfileCommunitiesSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-24 rounded-xl bg-white/70 border border-brand-form-border/25" />
      ))}
    </div>
  );
}

export function TestAttemptSkeleton() {
  return (
    <div className="app-shell py-10 space-y-6 animate-pulse" aria-hidden="true">
      <div className="h-8 w-1/2 max-w-sm bg-brand-dark/10 rounded" />
      <div className="h-4 w-1/3 bg-brand-dark/10 rounded" />
      <div className="h-56 rounded-[1.5em] bg-white/80 border border-brand-form-border/30" />
      <div className="flex gap-3">
        <div className="h-10 w-28 rounded-full bg-brand-dark/10" />
        <div className="h-10 w-28 rounded-full bg-brand-dark/10" />
      </div>
    </div>
  );
}

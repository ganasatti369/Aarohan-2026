import { Link } from "@tanstack/react-router";

export function AgriMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="34"
      height="34"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="18" fill="currentColor" fillOpacity="0.12" />
      <path d="M20 33V16" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M20 22C9 23 5 14 6 8c10-1 16 6 14 14Z" fill="currentColor" />
      <path d="M21 16C20 7 27 3 35 4c1 8-5 14-14 12Z" fill="currentColor" />
      <path
        d="m10 12 9 9M30 8l-8 8"
        stroke="var(--primary-foreground)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M8 34h24" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="Jay Kisan Home">
      <span className="brand-mark">
        <AgriMark />
      </span>
      <span className="flex flex-col leading-none">
        <span className="brand-name text-lg sm:text-xl tracking-tight">
          Jay <span className="text-emerald-800">Kisan</span>
        </span>
        {!compact && (
          <span className="hidden sm:block text-[10px] font-medium text-muted-foreground tracking-normal mt-0.5">
            From Seed to Harvest
          </span>
        )}
      </span>
    </Link>
  );
}

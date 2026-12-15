export function HeaderSkeleton() {
  return (
    <header className="w-full bg-background">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <div className="h-7 w-44 animate-pulse rounded bg-muted" />
        <div className="hidden items-center gap-8 md:flex">
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="h-4 w-14 animate-pulse rounded bg-muted" />
        </div>
        <div className="hidden h-9 w-40 animate-pulse rounded bg-muted md:block" />
        <div className="size-9 animate-pulse rounded bg-muted md:hidden" />
      </div>
    </header>
  );
}

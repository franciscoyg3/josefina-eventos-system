export function HeaderSkeleton() {
  return (
    <header className="w-full bg-background" aria-hidden="true">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <span className="font-serif text-2xl text-[#8a7226]">
          Josefina Eventos
        </span>

        <div className="hidden items-center gap-8 md:flex">
          {[40, 36, 52, 48].map((w, i) => (
            <div
              key={i}
              style={{ width: w }}
              className="h-4 animate-pulse rounded bg-muted"
            />
          ))}
        </div>

        <div className="hidden items-center gap-6 md:flex">
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
        </div>

        <div className="size-9 animate-pulse rounded-md bg-muted md:hidden" />
      </div>
    </header>
  );
}

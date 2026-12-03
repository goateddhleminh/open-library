export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-[var(--bg-subtle)]" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="hidden space-y-2 lg:col-span-3 lg:block">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-9">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

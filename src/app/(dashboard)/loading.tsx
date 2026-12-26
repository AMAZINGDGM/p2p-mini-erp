export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-lg bg-border/70" />
        <div className="h-4 w-80 max-w-full rounded-md bg-border/50" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-border bg-surface p-5 space-y-4"
          >
            <div className="h-3 w-28 rounded bg-border/60" />
            <div className="h-6 w-36 rounded bg-border/70" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-72 rounded-xl border border-border bg-surface" />
        <div className="lg:col-span-5 h-72 rounded-xl border border-border bg-surface" />
      </div>
    </div>
  );
}

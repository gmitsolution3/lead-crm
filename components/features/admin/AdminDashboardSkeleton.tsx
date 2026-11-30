export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6 pb-16 animate-pulse">
      <div className="h-24 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-stone-200/80" />
            <div className="h-7 w-16 rounded bg-stone-200/80" />
            <div className="h-2 w-full rounded bg-stone-200/60" />
          </div>
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-6" />
      <div className="h-56 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-6" />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
      <div className="md:col-span-1 h-72 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-6 flex flex-col items-center gap-4">
        <div className="h-24 w-24 rounded-full bg-stone-200/80" />
        <div className="h-4 w-32 rounded bg-stone-200/80" />
        <div className="h-3 w-44 rounded bg-stone-200/60" />
      </div>
      <div className="md:col-span-2 h-72 rounded-2xl border border-stone-200/80 bg-[#FCFBF8] p-6 space-y-4">
        <div className="h-4 w-40 rounded bg-stone-200/80" />
        <div className="h-10 w-full rounded-lg bg-stone-200/60" />
        <div className="h-10 w-full rounded-lg bg-stone-200/60" />
      </div>
    </div>
  );
}

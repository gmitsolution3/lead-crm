export function HeaderRoleSkeleton() {
  return (
    <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-stone-200 animate-pulse">
      <div className="h-5 w-14 rounded-full bg-stone-200/80" />
      <div className="h-8 w-8 rounded-lg bg-stone-200/60" />
    </div>
  );
}

export function HeaderEngineSkeleton() {
  return (
    <div className="h-8 w-32 rounded-xl bg-stone-200/70 animate-pulse border border-stone-200/80" />
  );
}

export function HeaderNotificationsSkeleton() {
  return (
    <div className="space-y-2 p-2 animate-pulse">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-lg bg-stone-100 p-2.5 space-y-1.5">
          <div className="h-3 w-32 rounded bg-stone-200" />
          <div className="h-2.5 w-48 rounded bg-stone-200/70" />
        </div>
      ))}
    </div>
  );
}

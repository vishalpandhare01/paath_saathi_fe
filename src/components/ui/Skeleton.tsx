export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12" aria-busy="true">
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-3.5 w-48" />
          <div className="mt-5 grid grid-cols-3 gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
          <Skeleton className="mt-5 h-10 w-full" />
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-3 h-20 w-full" />
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
          <Skeleton className="h-5 w-36" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

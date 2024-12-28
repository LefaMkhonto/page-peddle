import { Skeleton } from "@/components/ui/skeleton";

export function CustomSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-3/5 max-w-sm mb-4" />
      <div className="flex flex-col space-y-2">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
export function SkeletonCard() {
  return (
    <div className="flex flex-col p-4 max-w-[300px] gap-y-2 ring-1 ring-black rounded-md justify-center">
      <Skeleton className="h-[256px] w-[256px]" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-full" />
    </div>
  );
}

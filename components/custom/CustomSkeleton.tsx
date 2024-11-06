import { Skeleton } from "@/components/ui/skeleton";

export default function CustomSkeleton() {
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

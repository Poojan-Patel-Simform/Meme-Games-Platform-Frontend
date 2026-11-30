import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder shown while access is being confirmed; never reveals protected content. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-1 flex-col gap-4 p-8">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full max-w-md" />
    </div>
  );
}

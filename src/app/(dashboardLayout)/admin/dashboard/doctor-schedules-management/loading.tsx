import { Skeleton } from "@/components/ui/skeleton";

export default function DoctorSchedulesManagementLoading() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border p-5">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="space-y-3 rounded-lg border p-4">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-9 w-24" />
        </div>
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

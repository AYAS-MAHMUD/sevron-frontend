import ScheduleManagement from "@/components/module/admin/scheduleManagement/scheduleManagement";
import { getSchedules } from "@/services/schedule.service";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";

const DoctorSchedulesManagementPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const queryParams = await searchParams;
  const queryString = Object.entries(queryParams)
    .flatMap(([key, value]) => {
      if (value === undefined) {
        return [];
      }

      return (Array.isArray(value) ? value : [value]).map(
        (entry) => `${encodeURIComponent(key)}=${encodeURIComponent(entry)}`,
      );
    })
    .join("&");
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["schedules", queryString],
    queryFn: () => getSchedules(queryString),
    staleTime: 1000 * 60,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ScheduleManagement initialQueryString={queryString} />
    </HydrationBoundary>
  );
};

export default DoctorSchedulesManagementPage;
"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { ApiResponse, PaginationMeta } from "@/types/api.types";
import type {
  ICreateDoctorSchedulePayload,
  IDoctorSchedule,
} from "@/types/doctorSchedule.types";
import type { ISchedule } from "@/types/schedule.types";

const PAGE_SIZE = 100;

type ListPage<T> =
  | T[]
  | {
      data: T[];
      meta?: PaginationMeta;
    };

const unpackPage = <T>(response: ApiResponse<ListPage<T>>) => {
  const payload = response.data;
  const data = Array.isArray(payload) ? payload : payload?.data;
  const meta = Array.isArray(payload)
    ? response.meta
    : payload?.meta ?? response.meta;

  if (!Array.isArray(data)) {
    throw new Error("The doctor schedules API returned an invalid list response.");
  }

  return { data, meta };
};

const getAllPages = async <T>(
  loadPage: (page: number) => Promise<ApiResponse<ListPage<T>>>,
  stopAfterPage?: (records: T[]) => boolean,
) => {
  const records: T[] = [];

  for (let page = 1; ; page += 1) {
    const response = await loadPage(page);
    const result = unpackPage(response);
    records.push(...result.data);

    if (
      stopAfterPage?.(result.data) ||
      (result.meta
        ? page >= result.meta.totalPages
        : result.data.length < PAGE_SIZE)
    ) {
      break;
    }
  }

  return records;
};

export const getMyDoctorSchedules = async () =>
  getAllPages<IDoctorSchedule>((page) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sortBy: "schedule.startDateTime",
      sortOrder: "asc",
    });

    return httpClient.get<ListPage<IDoctorSchedule>>(
      `/doctor-schedule/my-doctor-schedules?${params.toString()}`,
    );
  });

export const getAvailableDoctorSchedules = async () => {
  const now = Date.now();
  const schedules = await getAllPages<ISchedule>(
    (page) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
        sortBy: "startDateTime",
        sortOrder: "asc",
      });

      return httpClient.get<ListPage<ISchedule>>(
        `/schedules?${params.toString()}`,
      );
    },
  );

  return schedules
    .filter((schedule) => new Date(schedule.startDateTime).getTime() >= now)
    .sort(
      (first, second) =>
        new Date(first.startDateTime).getTime() -
        new Date(second.startDateTime).getTime(),
    );
};

export const createMyDoctorSchedule = async (
  payload: ICreateDoctorSchedulePayload,
) =>
  httpClient.post<{ count: number }>(
    "/doctor-schedule/create-my-doctor-schedule",
    payload,
  );

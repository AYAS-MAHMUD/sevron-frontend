"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { ApiResponse, PaginationMeta } from "@/types/api.types";
import type {
  ICreateSchedulePayload,
  ISchedule,
  IUpdateSchedulePayload,
} from "@/types/schedule.types";

export const getSchedules = async (queryString = "") => {
  const params = new URLSearchParams(queryString);
  if (!params.has("include")) {
    params.set("include", "doctorSchedules,appointments");
  }

  const response = await httpClient.get<
    ISchedule[] | { data: ISchedule[]; meta?: PaginationMeta }
  >(`/schedules?${params.toString()}`);
  const schedules = Array.isArray(response.data)
    ? response.data
    : response.data?.data;

  if (!Array.isArray(schedules)) {
    throw new Error("The schedules API returned an invalid list response.");
  }

  const meta = Array.isArray(response.data)
    ? response.meta
    : response.data.meta ?? response.meta;

  return {
    ...response,
    data: schedules,
    meta,
  } satisfies ApiResponse<ISchedule[]>;
};

export const getScheduleById = async (id: string) =>
  httpClient.get<ISchedule>(`/schedules/${id}`);

export const createSchedules = async (payload: ICreateSchedulePayload) =>
  httpClient.post<ISchedule[]>("/schedules", payload);

export const updateSchedule = async (
  id: string,
  payload: IUpdateSchedulePayload,
) => httpClient.patch<ISchedule>(`/schedules/${id}`, payload);

export const deleteSchedule = async (id: string) =>
  httpClient.delete<ISchedule>(`/schedules/${id}`);

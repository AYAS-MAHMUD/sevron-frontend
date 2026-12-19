"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type {
  IAppointment,
  IUpdateAppointmentPayload,
} from "@/types/appointment";

export const getAllAppointments = async () =>
  httpClient.get<IAppointment[]>("/appointment/all-appointments");

export const getMyAppointments = async () =>
  httpClient.get<IAppointment[]>("/appointment/my-appointments");

export const changeAppointmentStatus = async (
  id: string,
  payload: IUpdateAppointmentPayload,
) =>
  httpClient.patch<IAppointment>(
    `/appointment/change-appointment-status/${id}`,
    payload,
  );

"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { IAppointment } from "@/types/appointment";

export const getAllAppointments = async () =>
  httpClient.get<IAppointment[]>("/appointment/all-appointments");

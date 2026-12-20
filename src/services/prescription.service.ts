"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type {
  ICreatePrescriptionPayload,
  IPrescription,
  IUpdatePrescriptionPayload,
} from "@/types/prescription.types";

export const getMyPrescriptions = async () =>
  httpClient.get<IPrescription[]>("/prescription/my-prescriptions");

export const createPrescription = async (
  payload: ICreatePrescriptionPayload,
) => httpClient.post<IPrescription>("/prescription/", payload);

export const updatePrescription = async (
  id: string,
  payload: IUpdatePrescriptionPayload,
) => httpClient.patch<IPrescription>(`/prescription/${id}`, payload);

export const deletePrescription = async (id: string) =>
  httpClient.delete<IPrescription>(`/prescription/${id}`);

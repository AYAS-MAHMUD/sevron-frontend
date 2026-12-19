"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { ApiResponse } from "@/types/api.types";
import type {
  ICreateSpecialtyPayload,
  ISpecialty,
  IUpdateSpecialtyPayload,
} from "@/types/specialty.types";

const createFormData = (
  payload: ICreateSpecialtyPayload | IUpdateSpecialtyPayload,
) => {
  const formData = new FormData();

  if (payload.title !== undefined) {
    formData.append("title", payload.title);
  }
  if (payload.description !== undefined) {
    formData.append("description", payload.description);
  }
  if (payload.icon) {
    formData.append("file", payload.icon);
  }

  return formData;
};

export const getSpecialties = async () =>
  httpClient.get<ISpecialty[]>("/specialties");

export const createSpecialty = async (
  payload: ICreateSpecialtyPayload,
): Promise<ApiResponse<ISpecialty>> =>
  httpClient.post<ISpecialty>(
    "/specialties",
    createFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const updateSpecialty = async (
  id: string,
  payload: IUpdateSpecialtyPayload,
): Promise<ApiResponse<ISpecialty>> =>
  httpClient.patch<ISpecialty>(
    `/specialties/${id}`,
    createFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const deleteSpecialty = async (
  id: string,
): Promise<ApiResponse<ISpecialty>> =>
  httpClient.delete<ISpecialty>(`/specialties/${id}`);

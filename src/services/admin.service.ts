"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type {
  IAdmin,
  IAdminListResult,
  IUpdateAdminPayload,
} from "@/types/admin.types";

export const getAllAdmins = async () =>
  httpClient.get<IAdminListResult>("/admin/all-admins");

export const getAdminById = async (id: string) =>
  httpClient.get<IAdmin>(`/admin/${id}`);

export const updateAdmin = async (
  id: string,
  payload: IUpdateAdminPayload,
) => httpClient.patch<IAdmin>(`/admin/${id}`, payload);

export const deleteAdmin = async (id: string) =>
  httpClient.delete<IAdmin>(`/admin/${id}`);

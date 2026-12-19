"use server";

import { httpClient } from "@/lib/axios/httpClient";
import type { ICreateAdminPayload, IAdmin } from "@/types/admin.types";
import type { IUserListResult } from "@/types/user.types";

export const getAllUsers = async () =>
  httpClient.get<IUserListResult>("/users/all-users");

export const createAdmin = async (
  payload: ICreateAdminPayload,
) => httpClient.post<IAdmin>("/users/create-admin", payload);

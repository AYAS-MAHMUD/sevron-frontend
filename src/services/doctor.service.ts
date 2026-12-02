"use server";

import { httpClient } from "@/lib/axios/httpClient";
import { ICreateDoctorPayload, IDoctor, IDoctorDetails, ISpecialty, IUpdateDoctorPayload } from "@/types/doctor.types";
import { ApiResponse, PaginationMeta } from "@/types/api.types";

export const getDoctors = async (queryString : string) => {
    try {
        const response = await httpClient.get<
            IDoctor[] | { doctors: IDoctor[]; totalDoctor: number }
        >(queryString ? `/doctors?${queryString}` : "/doctors");

        const doctors = Array.isArray(response.data)
            ? response.data
            : response.data?.doctors ?? [];
        const total = Array.isArray(response.data)
            ? doctors.length
            : response.data?.totalDoctor ?? doctors.length;

        const params = new URLSearchParams(queryString);
        const page = Number(params.get("page")) > 0 ? Number(params.get("page")) : 1;
        const limit = Number(params.get("limit")) > 0 ? Number(params.get("limit")) : 12;

        const meta: PaginationMeta = response.meta ?? {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
        };

        return {
            ...response,
            data: doctors,
            meta,
        } satisfies ApiResponse<IDoctor[]>;
    } catch (error) {
        console.log("Error fetching doctors:", error);
        throw error;
    }
}

export const getAllSpecialties = async () => {
    try {
        const specialties = await httpClient.get<ISpecialty[]>("/specialties");
        return specialties;
    } catch (error) {
        console.log("Error fetching specialties:", error);
        throw error;
    }
}

export const createDoctor = async (payload: ICreateDoctorPayload) => {
    try {
        const response = await httpClient.post<IDoctor>("/users/create-doctor", payload);
        return response;
    } catch (error) {
        console.log("Error creating doctor:", error);
        throw error;
    }
}

export const updateDoctor = async (id: string, payload: IUpdateDoctorPayload) => {
    try {
        const response = await httpClient.patch<IDoctor>(`/doctors/${id}`, payload);
        return response;
    } catch (error) {
        console.log("Error updating doctor:", error);
        throw error;
    }
}

export const deleteDoctor = async (id: string) => {
    try {
        const response = await httpClient.delete<{ message: string }>(`/doctors/${id}`);
        return response;
    } catch (error) {
        console.log("Error deleting doctor:", error);
        throw error;
    }
}

export const getDoctorById = async (id: string) => {
    try {
        const doctor = await httpClient.get<IDoctorDetails>(`/doctors/${id}`);
        return doctor;
    } catch (error) {
        console.log("Error fetching doctor by id:", error);
        throw error;
    }
}
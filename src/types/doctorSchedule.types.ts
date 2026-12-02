import type { ISchedule } from "./schedule.types";

export interface IDoctorSchedule {
  doctorId: string;
  scheduleId: string;
  isBooked: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  schedule: ISchedule;
}

export interface ICreateDoctorSchedulePayload {
  scheduleIds: string[];
}

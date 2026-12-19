import type { UserRole } from "@/lib/axios/authUtils";

export interface IProfilePatientHealthData {
  gender?: string;
  dateOfBirth?: string | Date;
  bloodGroup?: string;
  hasAllergies?: boolean;
  hasDiabetes?: boolean;
  height?: string;
  weight?: string;
  smokingStatus?: boolean;
  dietaryPreferences?: string;
  pregnancyStatus?: boolean;
  mentalHealthHistory?: string;
  immunizationStatus?: string;
  hasPastSurgeries?: boolean;
  recentAnxiety?: boolean;
  recentDepression?: boolean;
  maritalStatus?: string;
}

export interface IProfilePatient {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  appointments?: unknown[];
  reviews?: unknown[];
  prescriptions?: unknown[];
  medicalReports?: unknown[];
  patientHealthData?: IProfilePatientHealthData | null;
}

export interface IProfileDoctorSpecialty {
  specialty?: {
    id?: string;
    title?: string;
    description?: string;
    icon?: string;
  };
}

export interface IProfileDoctor {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
  registrationNumber?: string;
  experience?: number;
  gender?: string;
  appointmentFee?: number;
  qualification?: string;
  currentWorkingPlace?: string;
  designation?: string;
  averageRating?: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  specialties?: IProfileDoctorSpecialty[];
  appointments?: unknown[];
  reviews?: unknown[];
  prescriptions?: unknown[];
}

export interface IProfileAdmin {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string;
  contactNumber?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface IProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  emailVerified: boolean;
  needPasswordChange?: boolean;
  isDeleted?: boolean;
  image?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  patient?: IProfilePatient | null;
  doctor?: IProfileDoctor | null;
  admin?: IProfileAdmin | null;
}

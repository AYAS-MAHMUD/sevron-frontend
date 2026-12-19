import { UserRole } from "@/lib/axios/authUtils";

export interface UserInfo {
    id : string;
    name : string,
    email : string,
    role : UserRole
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "ACTIVE" | "BLOCKED" | "DELETED" | string;
  emailVerified: boolean;
  needPasswordChange?: boolean;
  isDeleted?: boolean;
  image?: string;
  deletedAt?: string | Date | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface IUserListResult {
  totalUser: number;
  result: IUser[];
}
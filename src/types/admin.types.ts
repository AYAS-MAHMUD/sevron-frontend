export interface IAdminUser {
  id?: string;
  email?: string;
  role?: string;
  status?: string;
  emailVerified?: boolean;
}

export interface IAdmin {
  id: string;
  name: string;
  email: string;
  profilePhoto?: string;
  contactNumber?: string;
  isDeleted?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  deletedAt?: string | Date | null;
  userId?: string;
  user?: IAdminUser;
}

export interface IAdminListResult {
  totalAdmin: number;
  allAdmin: IAdmin[];
}

export interface IUpdateAdminPayload {
  name?: string;
  email?: string;
  profilePhoto?: string;
  contactNumber?: string;
}

export interface ICreateAdminPayload {
  password: string;
  admin: {
    name: string;
    email: string;
    profilePhoto?: string;
    contactNumber?: string;
  };
  role: "ADMIN" | "SUPER_ADMIN";
}

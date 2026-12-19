export interface ISpecialty {
  id: string;
  title: string;
  description?: string;
  icon?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ICreateSpecialtyPayload {
  title: string;
  description?: string;
  icon?: File;
}

export interface IUpdateSpecialtyPayload {
  title?: string;
  description?: string;
  icon?: File;
}

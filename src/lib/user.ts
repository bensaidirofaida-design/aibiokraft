export interface User {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: Date | null;
  image: string | null;
  role: 'USER' | 'ADMIN';
  disabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  name?: string;
  email: string;
  password?: string;
  role?: 'USER' | 'ADMIN';
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: 'USER' | 'ADMIN';
  disabled?: boolean;
}

export interface UserFilters {
  search?: string;
  role?: 'USER' | 'ADMIN';
  disabled?: boolean;
  page?: number;
  limit?: number;
}
export type Role = "ADMIN" | "MANUFACTURING" | "ASSEMBLING" | "PACKAGING" | "SHIPPING";

export interface User {
  id: number;
  name: string;
  username: string;
  role: Role;
}

export interface RegisterRequest {
  name: string;
  username: string;
  password: string;
  role: Role;
}

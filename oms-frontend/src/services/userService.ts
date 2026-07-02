import api from "../api/axios";
import type { User, RegisterRequest } from "../types/user";

export const registerUser = async (data: RegisterRequest): Promise<User> => {
  const res = await api.post<User>("/users/register", data);
  return res.data;
};

export const getUserByUsername = async (username: string): Promise<User> => {
  const res = await api.get<User>(`/users/by-username/${username}`);
  return res.data;
};

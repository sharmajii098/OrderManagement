import auditApi from "../api/auditAxios";
import type { AuditLog } from "../types/audit";

export const getAllAuditLogs = async (): Promise<AuditLog[]> => {
  const res = await auditApi.get<AuditLog[]>("/audit");
  return res.data;
};

export const getAuditLogsByUser = async (username: string): Promise<AuditLog[]> => {
  const res = await auditApi.get<AuditLog[]>(`/audit/user/${username}`);
  return res.data;
};

export const getAuditLogsByService = async (serviceName: string): Promise<AuditLog[]> => {
  const res = await auditApi.get<AuditLog[]>(`/audit/service/${serviceName}`);
  return res.data;
};

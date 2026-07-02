export interface AuditLog {
  id: number;
  serviceName: string;
  action: string;
  username: string;
  details: string;
  timestamp: string;
}

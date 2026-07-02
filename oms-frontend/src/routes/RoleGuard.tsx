import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAppSelector } from "../store/hooks";

interface RoleGuardProps {
  children: ReactNode;
  roles: string[];
}

const RoleGuard = ({ children, roles }: RoleGuardProps) => {
  const role = useAppSelector((state) => state.auth.role) ?? "";

  if (!roles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default RoleGuard;

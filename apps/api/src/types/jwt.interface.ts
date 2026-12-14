import type { UserRole } from "@aerofolio/shared";

export interface JwtPayload {
  userId: string;
  role: UserRole;
  studentProfileId?: string | null;
}

import type { JwtPayload } from "../types/jwt.interface.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export {};

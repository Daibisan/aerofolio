import type { FieldErrorDetail } from "@aerofolio/shared";

export default class AppError extends Error {
  public statusCode: number;
  public errors?: FieldErrorDetail[];

  constructor(message: string, statusCode: number, errors?: FieldErrorDetail[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this);
  }
}

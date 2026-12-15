import type { ApiResponse, FieldErrorDetail } from "@aerofolio/shared";
import { Prisma } from "@prisma/client";
import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import AppError from "../utils/appError.util.js";

export const globalErrorHandler: ErrorRequestHandler<
    Record<string, never>,
    ApiResponse
> = (err, _req, res, _next) => {
    let statusCode = 500;
    let message = "Internal server error";
    let errors: FieldErrorDetail[] | undefined;

    if (err instanceof ZodError) {
        statusCode = 400;
        message = "Validation Error";
        errors = err.issues.map((issue) => ({
            field: issue.path.join(".") || "root",
            message: issue.message,
        }));
    } else if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        errors = err.errors;
    } else if (err instanceof multer.MulterError) {
        statusCode = 400;
        if (err.code === "LIMIT_FILE_SIZE") {
            message = "File size exceeds limit";
        } else if (
            err.code === "LIMIT_FILE_COUNT" ||
            err.code === "LIMIT_UNEXPECTED_FILE"
        ) {
            message = "Maximum number of uploaded files exceeded";
        } else {
            message = err.message;
        }
    } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            statusCode = 409;
            message = "Resource already exists";
        } else if (err.code === "P2025") {
            statusCode = 404;
            message = "Resource not found";
        }
    } else if (
        err instanceof SyntaxError &&
        "status" in err &&
        err.status === 400
    ) {
        statusCode = 400;
        message = "Invalid JSON payload";
    }

    if (env.NODE_ENV !== "production" && statusCode === 500) {
        console.error("UNHANDLED_ERROR:", err);
    }

    if (errors) {
        res.status(statusCode).json({
            success: false,
            message,
            errors,
        });
        return;
    }

    res.status(statusCode).json({
        success: false,
        error: message,
    });
};

import type { UploadFolder } from "@aerofolio/shared";
import crypto from "crypto";
import fs from "fs";
import multer from "multer";
import path from "path";
import AppError from "../utils/appError.util.js";

const DEFAULT_DOCUMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface UploadOptions {
  allowedMimeTypes?: string[];
  maxSizeMb?: number;
}

export const createUploadMiddleware = (
  folder: UploadFolder,
  options?: UploadOptions,
) => {
  const defaultMimes =
    folder === "avatars" ? AVATAR_MIME_TYPES : DEFAULT_DOCUMENT_MIME_TYPES;
  const allowedMimeTypes = options?.allowedMimeTypes ?? defaultMimes;
  const maxSizeMb = options?.maxSizeMb ?? 5;

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dest = path.resolve(process.cwd(), "uploads", folder);
      fs.mkdirSync(dest, { recursive: true });
      cb(null, dest);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: {
      fileSize: maxSizeMb * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        cb(new AppError("Unsupported file type", 400));
        return;
      }
      cb(null, true);
    },
  });
};

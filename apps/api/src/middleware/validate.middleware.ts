import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { deleteLocalFile } from "../utils/file.util.js";

interface RequestValidationSchema {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

const cleanupUploadedFiles = async (req: Request) => {
  const pathsToDelete: string[] = [];

  if (req.file) {
    pathsToDelete.push(req.file.path);
  }

  if (Array.isArray(req.files)) {
    for (const file of req.files) {
      pathsToDelete.push(file.path);
    }
  } else if (req.files && typeof req.files === "object") {
    for (const fileList of Object.values(req.files)) {
      for (const file of fileList) {
        pathsToDelete.push(file.path);
      }
    }
  }

  if (pathsToDelete.length > 0) {
    await Promise.all(pathsToDelete.map((filePath) => deleteLocalFile(filePath)));
  }
};

export const validate = (schema: RequestValidationSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.params) {
        req.params = (await schema.params.parseAsync(
          req.params,
        )) as typeof req.params;
      }

      if (schema.query) {
        res.locals.query = await schema.query.parseAsync(req.query);
      }

      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }

      next();
    } catch (error) {
      await cleanupUploadedFiles(req);
      next(error);
    }
  };
};
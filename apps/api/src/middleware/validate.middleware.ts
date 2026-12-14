import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

interface RequestValidationSchema {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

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
      next(error);
    }
  };
};

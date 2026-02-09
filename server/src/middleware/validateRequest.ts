/**
 * Request validation middleware using Zod schemas.
 *
 * Validates request body, query parameters, and route parameters
 * against Zod schemas.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { InvalidInputError } from '../models/errors';

/**
 * Validation target type.
 */
type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Creates a validation middleware for a specific request part.
 *
 * @param schema - Zod schema to validate against
 * @param target - Part of request to validate (body, query, or params)
 * @returns Express middleware function
 */
export function validateRequest(
  schema: ZodSchema,
  target: ValidationTarget = 'body'
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Get the data to validate based on target
      const dataToValidate = req[target];

      // Validate data against schema
      const validatedData = schema.parse(dataToValidate);

      // Replace request data with validated data
      req[target] = validatedData;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Extract validation errors
        const errors = error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        next(new InvalidInputError('Request validation failed', { errors }));
      } else {
        next(error);
      }
    }
  };
}

/**
 * Validates request body.
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 */
export function validateBody(schema: ZodSchema) {
  return validateRequest(schema, 'body');
}

/**
 * Validates query parameters.
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 */
export function validateQuery(schema: ZodSchema) {
  return validateRequest(schema, 'query');
}

/**
 * Validates route parameters.
 *
 * @param schema - Zod schema to validate against
 * @returns Express middleware function
 */
export function validateParams(schema: ZodSchema) {
  return validateRequest(schema, 'params');
}

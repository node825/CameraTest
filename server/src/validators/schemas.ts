/**
 * Validation schemas using Zod.
 *
 * Defines validation rules for API request data.
 */

import { z } from 'zod';

/**
 * Login request schema.
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required')
    .max(50, 'Username must be at most 50 characters'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(100, 'Password must be at most 100 characters'),
});

/**
 * Submit result request schema.
 */
export const submitResultSchema = z.object({
  result: z.enum(['matched', 'not_matched'], {
    errorMap: () => ({
      message: 'Result must be either "matched" or "not_matched"',
    }),
  }),
});

/**
 * Image ID parameter schema.
 */
export const imageIdParamSchema = z.object({
  imageId: z.string().min(1, 'Image ID is required'),
});

/**
 * User ID parameter schema.
 */
export const userIdParamSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

/**
 * Create image request schema.
 */
export const createImageSchema = z.object({
  fileName: z
    .string()
    .min(1, 'File name is required')
    .max(255, 'File name must be at most 255 characters'),
  imageUrl: z
    .string()
    .min(1, 'Image URL is required')
    .url('Image URL must be a valid URL'),
});

/**
 * Query status parameter schema.
 */
export const statusQuerySchema = z.object({
  status: z
    .enum(['waiting', 'processing', 'matched', 'not_matched', 'skipped'])
    .optional(),
});

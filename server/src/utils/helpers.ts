/**
 * Helper utility functions.
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique UUID v4 identifier.
 *
 * @returns A unique UUID string
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * Gets the current timestamp in ISO 8601 format.
 *
 * @returns ISO 8601 timestamp string
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Calculates the time difference between two timestamps in milliseconds.
 *
 * @param startTime - Start timestamp in ISO 8601 format
 * @param endTime - End timestamp in ISO 8601 format (defaults to now)
 * @returns Time difference in milliseconds
 */
export function calculateTimeDifference(
  startTime: string,
  endTime: string = getCurrentTimestamp()
): number {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  return end - start;
}

/**
 * Checks if a timestamp has exceeded a timeout duration.
 *
 * @param timestamp - Timestamp to check in ISO 8601 format
 * @param timeoutMs - Timeout duration in milliseconds
 * @returns True if timestamp has exceeded timeout
 */
export function hasTimedOut(timestamp: string, timeoutMs: number): boolean {
  const elapsed = calculateTimeDifference(timestamp);
  return elapsed > timeoutMs;
}

/**
 * Safely parses JSON with error handling.
 *
 * @param jsonString - JSON string to parse
 * @param defaultValue - Default value if parsing fails
 * @returns Parsed object or default value
 */
export function safeJsonParse<T>(jsonString: string, defaultValue: T): T {
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * Delays execution for a specified number of milliseconds.
 *
 * @param ms - Milliseconds to delay
 * @returns Promise that resolves after the delay
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Removes sensitive fields from an object.
 *
 * @param obj - Object to sanitize
 * @param sensitiveFields - Array of field names to remove
 * @returns Sanitized object
 */
export function removeSensitiveFields<T extends Record<string, unknown>>(
  obj: T,
  sensitiveFields: string[] = ['password', 'token', 'secret']
): Partial<T> {
  const sanitized = { ...obj };
  for (const field of sensitiveFields) {
    delete sanitized[field];
  }
  return sanitized;
}

/**
 * Formats a duration in milliseconds to a human-readable string.
 *
 * @param ms - Duration in milliseconds
 * @returns Formatted duration string
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

/**
 * Validates that a string is a valid UUID.
 *
 * @param id - String to validate
 * @returns True if string is a valid UUID
 */
export function isValidUuid(id: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
}

/**
 * Clamps a number between a minimum and maximum value.
 *
 * @param value - Value to clamp
 * @param min - Minimum value
 * @param max - Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculates the average of an array of numbers.
 *
 * @param numbers - Array of numbers
 * @returns Average value, or 0 if array is empty
 */
export function calculateAverage(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  return sum / numbers.length;
}

/**
 * Chunks an array into smaller arrays of specified size.
 *
 * @param array - Array to chunk
 * @param size - Size of each chunk
 * @returns Array of chunked arrays
 */
export function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Creates a debounced function that delays invoking func until after
 * wait milliseconds have elapsed since the last time the debounced
 * function was invoked.
 *
 * @param func - Function to debounce
 * @param waitMs - Milliseconds to wait
 * @returns Debounced function
 */
export function debounce<T extends (...args: unknown[]) => void>(
  func: T,
  waitMs: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return function (...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func(...args);
    }, waitMs);
  };
}

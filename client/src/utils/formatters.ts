/**
 * Utility functions for formatting data.
 */

/**
 * Formats a timestamp into a human-readable date and time string.
 *
 * @param timestamp - ISO 8601 timestamp string
 * @returns Formatted date and time string
 *
 * @example
 * ```ts
 * formatDateTime('2024-01-15T10:30:00.000Z')
 * // Returns: "1/15/2024, 10:30:00 AM"
 * ```
 */
export const formatDateTime = (timestamp: string): string => {
  return new Date(timestamp).toLocaleString();
};

/**
 * Formats a timestamp into a human-readable date string.
 *
 * @param timestamp - ISO 8601 timestamp string
 * @returns Formatted date string
 *
 * @example
 * ```ts
 * formatDate('2024-01-15T10:30:00.000Z')
 * // Returns: "1/15/2024"
 * ```
 */
export const formatDate = (timestamp: string): string => {
  return new Date(timestamp).toLocaleDateString();
};

/**
 * Formats a timestamp into a human-readable time string.
 *
 * @param timestamp - ISO 8601 timestamp string
 * @returns Formatted time string
 *
 * @example
 * ```ts
 * formatTime('2024-01-15T10:30:00.000Z')
 * // Returns: "10:30:00 AM"
 * ```
 */
export const formatTime = (timestamp: string): string => {
  return new Date(timestamp).toLocaleTimeString();
};

/**
 * Formats milliseconds into a human-readable duration string.
 *
 * @param milliseconds - Duration in milliseconds
 * @returns Formatted duration string
 *
 * @example
 * ```ts
 * formatDuration(65000)
 * // Returns: "1m 5s"
 * ```
 */
export const formatDuration = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
};

/**
 * Formats a number as a percentage string.
 *
 * @param value - The value to format
 * @param total - The total value
 * @param decimals - Number of decimal places (default: 0)
 * @returns Formatted percentage string
 *
 * @example
 * ```ts
 * formatPercentage(75, 100)
 * // Returns: "75%"
 * ```
 */
export const formatPercentage = (
  value: number,
  total: number,
  decimals = 0
): string => {
  if (total === 0) return '0%';
  const percentage = (value / total) * 100;
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Truncates a string to a specified length and adds ellipsis.
 *
 * @param text - The text to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated string
 *
 * @example
 * ```ts
 * truncateText('This is a long text', 10)
 * // Returns: "This is a..."
 * ```
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

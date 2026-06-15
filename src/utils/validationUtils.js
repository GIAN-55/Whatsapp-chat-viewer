/**
 * Validation Utilities - Pure functions for validation
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate date range
 * @param {Date} fromDate - Start date
 * @param {Date} toDate - End date
 * @returns {boolean} True if valid range
 */
export function isValidDateRange(fromDate, toDate) {
  if (!fromDate || !toDate) return true;
  return new Date(fromDate) <= new Date(toDate);
}

/**
 * Validate file size
 * @param {number} size - File size in bytes
 * @param {number} maxSize - Maximum allowed size in bytes
 * @returns {boolean} True if valid
 */
export function isValidFileSize(size, maxSize) {
  return size <= maxSize;
}

/**
 * Validate chat ID format
 * @param {string} id - Chat ID to validate
 * @returns {boolean} True if valid
 */
export function isValidChatId(id) {
  return id && typeof id === 'string' && id.length > 0;
}

/**
 * Validate message ID format
 * @param {string} id - Message ID to validate
 * @returns {boolean} True if valid
 */
export function isValidMessageId(id) {
  return id && typeof id === 'string' && id.length > 0;
}

export default {
  isValidEmail,
  isValidUrl,
  isValidDateRange,
  isValidFileSize,
  isValidChatId,
  isValidMessageId
};

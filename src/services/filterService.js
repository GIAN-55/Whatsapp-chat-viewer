/**
 * Filter Service - Pure functions for filter operations
 * No UI or React dependencies
 */

/**
 * Filter files by type
 * @param {Array} files - Array of file objects
 * @param {string} type - File type ('all', 'image', 'video', 'audio', 'document', 'sticker', 'gif', 'link')
 * @returns {Array} Filtered files
 */
export function filterByFileType(files, type) {
  if (!type || type === 'all') return files;
  return files.filter(file => file.type === type);
}

/**
 * Filter items by date range
 * @param {Array} items - Array of items with timestamp
 * @param {Date} fromDate - Start date
 * @param {Date} toDate - End date
 * @returns {Array} Filtered items
 */
export function filterByDateRange(items, fromDate, toDate) {
  if (!fromDate && !toDate) return items;
  
  return items.filter(item => {
    const itemDate = new Date(item.timestamp || item.messageTimestamp);
    if (fromDate && itemDate < fromDate) return false;
    if (toDate && itemDate > toDate) return false;
    return true;
  });
}

/**
 * Filter items by chat
 * @param {Array} items - Array of items with chatId
 * @param {string} chatId - Chat ID
 * @returns {Array} Filtered items
 */
export function filterByChat(items, chatId) {
  if (!chatId) return items;
  return items.filter(item => item.chatId === chatId);
}

/**
 * Apply multiple filters
 * @param {Array} items - Array of items
 * @param {Object} filters - Filter object
 * @returns {Array} Filtered items
 */
export function applyMultipleFilters(items, filters) {
  let result = [...items];
  
  if (filters.type) {
    result = filterByFileType(result, filters.type);
  }
  
  if (filters.fromDate || filters.toDate) {
    result = filterByDateRange(result, filters.fromDate, filters.toDate);
  }
  
  if (filters.chatId) {
    result = filterByChat(result, filters.chatId);
  }
  
  if (filters.query) {
    const lowerQuery = filters.query.toLowerCase();
    result = result.filter(item => 
      item.messageText?.toLowerCase().includes(lowerQuery) ||
      item.text?.toLowerCase().includes(lowerQuery)
    );
  }
  
  return result;
}

export default {
  filterByFileType,
  filterByDateRange,
  filterByChat,
  applyMultipleFilters
};

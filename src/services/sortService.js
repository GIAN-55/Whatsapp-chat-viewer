/**
 * Sort Service - Pure functions for sort operations
 * No UI or React dependencies
 */

/**
 * Sort items by date
 * @param {Array} items - Array of items with timestamp
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted items
 */
export function sortByDate(items, order = 'desc') {
  if (!Array.isArray(items)) {
    console.error('sortByDate: items is not an array', items);
    return [];
  }
  return [...items].sort((a, b) => {
    const dateA = new Date(a.timestamp || a.messageTimestamp);
    const dateB = new Date(b.timestamp || b.messageTimestamp);
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/**
 * Sort items by name
 * @param {Array} items - Array of items with name/fileName
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted items
 */
export function sortByName(items, order = 'asc') {
  return [...items].sort((a, b) => {
    const nameA = (a.name || a.fileName || '').toLowerCase();
    const nameB = (b.name || b.fileName || '').toLowerCase();
    return order === 'asc' 
      ? nameA.localeCompare(nameB)
      : nameB.localeCompare(nameA);
  });
}

/**
 * Sort items by file size
 * @param {Array} items - Array of items with fileSize
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted items
 */
export function sortBySize(items, order = 'desc') {
  return [...items].sort((a, b) => {
    const sizeA = a.fileSize || 0;
    const sizeB = b.fileSize || 0;
    return order === 'asc' ? sizeA - sizeB : sizeB - sizeA;
  });
}

export default {
  sortByDate,
  sortByName,
  sortBySize
};

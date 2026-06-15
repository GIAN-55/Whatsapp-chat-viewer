/**
 * Message Service - Pure functions for message operations
 * No UI or React dependencies
 */

/**
 * Get messages with pagination
 * @param {Array} messages - Array of message objects
 * @param {number} limit - Number of messages to return
 * @param {number} offset - Offset for pagination
 * @returns {Array} Paginated messages
 */
export function getMessages(messages, limit = 50, offset = 0) {
  return messages.slice(offset, offset + limit);
}

/**
 * Get message by ID
 * @param {Array} messages - Array of message objects
 * @param {string} id - Message ID
 * @returns {Object|null} Message object or null
 */
export function getMessageById(messages, id) {
  return messages.find(message => message.id === id) || null;
}

/**
 * Filter messages by keyword
 * @param {Array} messages - Array of message objects
 * @param {string} query - Search query
 * @returns {Array} Filtered messages
 */
export function filterMessages(messages, query) {
  if (!query) return messages;
  const lowerQuery = query.toLowerCase();
  // Escape special regex characters in query
  const escapedQuery = lowerQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Use word boundaries to match query as standalone word
  const regex = new RegExp(`\\b${escapedQuery}\\b`, 'i');
  return messages.filter(message => {
    const text = message.text || '';
    const sender = message.sender || '';
    // Match query as standalone word in text or sender
    return regex.test(text) || regex.test(sender);
  });
}

/**
 * Search messages by keyword (alias for filterMessages)
 * @param {Array} messages - Array of message objects
 * @param {string} query - Search query
 * @returns {Array} Filtered messages
 */
export function searchMessages(messages, query) {
  return filterMessages(messages, query);
}

/**
 * Navigate through search results
 * @param {Array} results - Array of search results
 * @param {number} currentIndex - Current index in results
 * @param {string} direction - 'next' or 'previous'
 * @returns {number} New index
 */
export function navigateResults(results, currentIndex, direction) {
  if (results.length === 0) return -1;
  
  if (direction === 'next') {
    return currentIndex < results.length - 1 ? currentIndex + 1 : 0;
  } else if (direction === 'previous') {
    return currentIndex > 0 ? currentIndex - 1 : results.length - 1;
  }
  
  return currentIndex;
}

/**
 * Filter messages by date range
 * @param {Array} messages - Array of message objects
 * @param {Date} fromDate - Start date
 * @param {Date} toDate - End date
 * @returns {Array} Filtered messages
 */
export function filterMessagesByDate(messages, fromDate, toDate) {
  if (!fromDate && !toDate) return messages;
  
  return messages.filter(message => {
    const messageDate = new Date(message.timestamp);
    if (fromDate && messageDate < fromDate) return false;
    if (toDate && messageDate > toDate) return false;
    return true;
  });
}

/**
 * Invert message sent/received status
 * @param {Array} messages - Array of message objects
 * @returns {Array} Messages with inverted status
 */
export function invertMessages(messages) {
  return messages.map(message => ({
    ...message,
    isSent: !message.isSent
  }));
}

/**
 * Group messages by date
 * @param {Array} messages - Array of message objects
 * @returns {Array} Array of objects with date and messages
 */
export function groupMessagesByDate(messages) {
  const groups = {};
  
  messages.forEach(message => {
    const date = new Date(message.timestamp);
    const dateKey = date.toDateString();
    
    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: dateKey,
        messages: []
      };
    }
    
    groups[dateKey].messages.push(message);
  });
  
  return Object.values(groups).sort((a, b) => 
    new Date(b.date) - new Date(a.date)
  );
}

export default {
  getMessages,
  getMessageById,
  filterMessages,
  searchMessages,
  navigateResults,
  filterMessagesByDate,
  invertMessages,
  groupMessagesByDate
};

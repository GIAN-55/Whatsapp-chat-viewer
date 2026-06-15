/**
 * Global Search Service - Search across all imported chats
 * Supports searching by text, date, file type, chat, and sender
 */

/**
 * Search messages by text
 * @param {Array} messages - Array of message objects
 * @param {string} query - Search query
 * @param {Object} options - Search options
 * @returns {Array} Matching messages
 */
export function searchMessagesByText(messages, query, options = {}) {
  if (!query) return messages;
  
  const { caseSensitive = false, wholeWord = false } = options;
  const searchQuery = caseSensitive ? query : query.toLowerCase();
  
  return messages.filter(message => {
    const text = message.text || '';
    const searchText = caseSensitive ? text : text.toLowerCase();
    
    if (wholeWord) {
      const words = searchText.split(/\s+/);
      return words.includes(searchQuery);
    }
    
    return searchText.includes(searchQuery);
  });
}

/**
 * Search messages by date range
 * @param {Array} messages - Array of message objects
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Array} Matching messages
 */
export function searchMessagesByDateRange(messages, startDate, endDate) {
  return messages.filter(message => {
    const messageDate = new Date(message.timestamp);
    if (startDate && messageDate < startDate) return false;
    if (endDate && messageDate > endDate) return false;
    return true;
  });
}

/**
 * Search messages by sender
 * @param {Array} messages - Array of message objects
 * @param {string} sender - Sender name
 * @returns {Array} Matching messages
 */
export function searchMessagesBySender(messages, sender) {
  if (!sender) return messages;
  return messages.filter(message => 
    message.sender?.toLowerCase() === sender.toLowerCase()
  );
}

/**
 * Search messages by file type
 * @param {Array} messages - Array of message objects
 * @param {string} fileType - File type (image, video, audio, document, sticker, gif)
 * @returns {Array} Matching messages
 */
export function searchMessagesByFileType(messages, fileType) {
  if (!fileType) return messages;
  return messages.filter(message => 
    message.attachments?.some(att => att.type === fileType)
  );
}

/**
 * Search messages by chat ID
 * @param {Array} messages - Array of message objects
 * @param {string} chatId - Chat ID
 * @returns {Array} Matching messages
 */
export function searchMessagesByChat(messages, chatId) {
  if (!chatId) return messages;
  return messages.filter(message => message.chatId === chatId);
}

/**
 * Search messages with multiple filters
 * @param {Array} messages - Array of message objects
 * @param {Object} filters - Filter options
 * @returns {Array} Matching messages
 */
export function searchMessagesWithFilters(messages, filters = {}) {
  let results = messages;
  
  if (filters.text) {
    results = searchMessagesByText(results, filters.text, {
      caseSensitive: filters.caseSensitive,
      wholeWord: filters.wholeWord
    });
  }
  
  if (filters.startDate || filters.endDate) {
    results = searchMessagesByDateRange(results, filters.startDate, filters.endDate);
  }
  
  if (filters.sender) {
    results = searchMessagesBySender(results, filters.sender);
  }
  
  if (filters.fileType) {
    results = searchMessagesByFileType(results, filters.fileType);
  }
  
  if (filters.chatId) {
    results = searchMessagesByChat(results, filters.chatId);
  }
  
  return results;
}

/**
 * Search across multiple chats
 * @param {Array} chats - Array of chat objects with messages
 * @param {Object} filters - Filter options
 * @returns {Array} Matching messages with chat context
 */
export function searchAcrossChats(chats, filters = {}) {
  const results = [];
  
  chats.forEach(chat => {
    const chatMessages = chat.messages || [];
    const matchingMessages = searchMessagesWithFilters(chatMessages, filters);
    
    matchingMessages.forEach(message => {
      results.push({
        ...message,
        chatId: chat.id,
        chatName: chat.name,
        chatAvatar: chat.avatar,
        isGroup: chat.isGroup
      });
    });
  });
  
  // Sort by timestamp
  return results.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

/**
 * Get search statistics
 * @param {Array} results - Search results
 * @returns {Object} Statistics
 */
export function getSearchStatistics(results) {
  const stats = {
    total: results.length,
    byChat: {},
    bySender: {},
    byFileType: {},
    dateRange: { earliest: null, latest: null }
  };
  
  results.forEach(result => {
    // Count by chat
    if (result.chatName) {
      stats.byChat[result.chatName] = (stats.byChat[result.chatName] || 0) + 1;
    }
    
    // Count by sender
    if (result.sender) {
      stats.bySender[result.sender] = (stats.bySender[result.sender] || 0) + 1;
    }
    
    // Count by file type
    if (result.attachments) {
      result.attachments.forEach(att => {
        if (att.type) {
          stats.byFileType[att.type] = (stats.byFileType[att.type] || 0) + 1;
        }
      });
    }
    
    // Date range
    const resultDate = new Date(result.timestamp);
    if (!stats.dateRange.earliest || resultDate < stats.dateRange.earliest) {
      stats.dateRange.earliest = resultDate;
    }
    if (!stats.dateRange.latest || resultDate > stats.dateRange.latest) {
      stats.dateRange.latest = resultDate;
    }
  });
  
  return stats;
}

/**
 * Highlight search term in text
 * @param {string} text - The text to highlight
 * @param {string} query - The search query
 * @param {string} className - CSS class for highlight
 * @returns {string} HTML with highlighted term
 */
export function highlightSearchTerm(text, query, className = 'bg-yellow-200 dark:bg-yellow-600') {
  if (!query || !text) return text;
  
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, `<mark class="${className}">$1</mark>`);
}

export default {
  searchMessagesByText,
  searchMessagesByDateRange,
  searchMessagesBySender,
  searchMessagesByFileType,
  searchMessagesByChat,
  searchMessagesWithFilters,
  searchAcrossChats,
  getSearchStatistics,
  highlightSearchTerm
};

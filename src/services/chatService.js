/**
 * Chat Service - Pure functions for chat operations
 * No UI or React dependencies
 */

/**
 * Get all chats
 * @param {Array} chats - Array of chat objects
 * @returns {Array} All chats
 */
export function getChats(chats) {
  return chats;
}

/**
 * Get chat by ID
 * @param {Array} chats - Array of chat objects
 * @param {string} id - Chat ID
 * @returns {Object|null} Chat object or null
 */
export function getChatById(chats, id) {
  return chats.find(chat => chat.id === id) || null;
}

/**
 * Filter chats by search query
 * @param {Array} chats - Array of chat objects
 * @param {string} query - Search query
 * @returns {Array} Filtered chats
 */
export function filterChats(chats, query) {
  if (!query) return chats;
  const lowerQuery = query.toLowerCase();
  return chats.filter(chat => 
    chat.name.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Sort chats by last message timestamp
 * @param {Array} chats - Array of chat objects
 * @returns {Array} Sorted chats
 */
export function sortChats(chats) {
  return [...chats].sort((a, b) => {
    const dateA = a.lastMessage?.timestamp || a.createdAt;
    const dateB = b.lastMessage?.timestamp || b.createdAt;
    return new Date(dateB) - new Date(dateA);
  });
}

/**
 * Calculate chat statistics
 * @param {Object} chat - Chat object
 * @returns {Object} Statistics object
 */
export function calculateChatStats(chat) {
  return {
    messageCount: chat.messageCount || 0,
    fileCount: chat.fileCount || 0
  };
}

export default {
  getChats,
  getChatById,
  filterChats,
  sortChats,
  calculateChatStats
};

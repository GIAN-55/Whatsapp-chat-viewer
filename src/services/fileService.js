/**
 * File Service - Pure functions for file operations
 * No UI or React dependencies
 */

/**
 * Get files by type from a chat
 * @param {Array} messages - Array of message objects
 * @param {string} type - File type ('image', 'video', 'audio', 'document', 'sticker', 'gif')
 * @returns {Array} Files of specified type
 */
export function getFilesByType(messages, type) {
  const files = [];
  
  messages.forEach(message => {
    if (message.attachments) {
      message.attachments.forEach(attachment => {
        if (attachment.type === type) {
          files.push({
            ...attachment,
            messageId: message.id,
            messageText: message.text,
            messageTimestamp: message.timestamp
          });
        }
      });
    }
  });
  
  return files;
}

/**
 * Get all files from a chat
 * @param {Array} messages - Array of message objects
 * @returns {Array} All files
 */
export function getAllFiles(messages) {
  const files = [];
  
  messages.forEach(message => {
    if (message.attachments) {
      message.attachments.forEach(attachment => {
        files.push({
          ...attachment,
          messageId: message.id,
          messageText: message.text,
          messageTimestamp: message.timestamp
        });
      });
    }
  });
  
  return files;
}

/**
 * Filter files by chat
 * @param {Array} files - Array of file objects
 * @param {string} chatId - Chat ID
 * @returns {Array} Files from specified chat
 */
export function filterFilesByChat(files, chatId) {
  if (!chatId) return files;
  return files.filter(file => file.chatId === chatId);
}

/**
 * Get file by ID
 * @param {Array} files - Array of file objects
 * @param {string} id - File ID
 * @returns {Object|null} File object or null
 */
export function getFileById(files, id) {
  return files.find(file => file.id === id) || null;
}

export default {
  getFilesByType,
  getAllFiles,
  filterFilesByChat,
  getFileById
};

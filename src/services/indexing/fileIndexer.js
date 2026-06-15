/**
 * File Indexer - Indexes files from imported chats for search and filtering
 */
import { FILE_TYPES } from '../../utils/constants';

/**
 * Extract files from messages
 * @param {Array} messages - Array of message objects
 * @returns {Array} Array of file objects
 */
export function extractFilesFromMessages(messages) {
  const files = [];
  
  messages.forEach((message, messageIndex) => {
    if (message.attachments && message.attachments.length > 0) {
      message.attachments.forEach((attachment, attachmentIndex) => {
        files.push({
          id: `file-${message.id}-${attachmentIndex}`,
          messageId: message.id,
          chatId: message.chatId,
          type: attachment.type,
          url: attachment.url,
          fileName: attachment.fileName,
          fileSize: attachment.fileSize,
          mimeType: attachment.mimeType,
          timestamp: message.timestamp,
          sender: message.sender,
          missing: attachment.missing,
          blob: attachment.blob
        });
      });
    }
  });
  
  return files;
}

/**
 * Index files by type
 * @param {Array} files - Array of file objects
 * @returns {Object} Files indexed by type
 */
export function indexFilesByType(files) {
  const index = {
    [FILE_TYPES.IMAGE]: [],
    [FILE_TYPES.VIDEO]: [],
    [FILE_TYPES.AUDIO]: [],
    [FILE_TYPES.DOCUMENT]: [],
    [FILE_TYPES.STICKER]: [],
    [FILE_TYPES.GIF]: [],
    [FILE_TYPES.LINK]: []
  };
  
  files.forEach(file => {
    if (index[file.type]) {
      index[file.type].push(file);
    }
  });
  
  return index;
}

/**
 * Index files by date
 * @param {Array} files - Array of file objects
 * @returns {Object} Files indexed by date (YYYY-MM-DD)
 */
export function indexFilesByDate(files) {
  const index = {};
  
  files.forEach(file => {
    const date = new Date(file.timestamp).toISOString().split('T')[0];
    if (!index[date]) {
      index[date] = [];
    }
    index[date].push(file);
  });
  
  return index;
}

/**
 * Index files by chat
 * @param {Array} files - Array of file objects
 * @returns {Object} Files indexed by chat ID
 */
export function indexFilesByChat(files) {
  const index = {};
  
  files.forEach(file => {
    if (!index[file.chatId]) {
      index[file.chatId] = [];
    }
    index[file.chatId].push(file);
  });
  
  return index;
}

/**
 * Index files by sender
 * @param {Array} files - Array of file objects
 * @returns {Object} Files indexed by sender
 */
export function indexFilesBySender(files) {
  const index = {};
  
  files.forEach(file => {
    const sender = file.sender || 'Unknown';
    if (!index[sender]) {
      index[sender] = [];
    }
    index[sender].push(file);
  });
  
  return index;
}

/**
 * Create comprehensive file index
 * @param {Array} messages - Array of message objects
 * @returns {Object} Comprehensive file index
 */
export function createFileIndex(messages) {
  const files = extractFilesFromMessages(messages);
  
  return {
    all: files,
    byType: indexFilesByType(files),
    byDate: indexFilesByDate(files),
    byChat: indexFilesByChat(files),
    bySender: indexFilesBySender(files),
    count: files.length,
    countByType: {
      [FILE_TYPES.IMAGE]: files.filter(f => f.type === FILE_TYPES.IMAGE).length,
      [FILE_TYPES.VIDEO]: files.filter(f => f.type === FILE_TYPES.VIDEO).length,
      [FILE_TYPES.AUDIO]: files.filter(f => f.type === FILE_TYPES.AUDIO).length,
      [FILE_TYPES.DOCUMENT]: files.filter(f => f.type === FILE_TYPES.DOCUMENT).length,
      [FILE_TYPES.STICKER]: files.filter(f => f.type === FILE_TYPES.STICKER).length,
      [FILE_TYPES.GIF]: files.filter(f => f.type === FILE_TYPES.GIF).length
    }
  };
}

/**
 * Search files by filename
 * @param {Array} files - Array of file objects
 * @param {string} query - Search query
 * @returns {Array} Filtered files
 */
export function searchFilesByName(files, query) {
  if (!query) return files;
  const lowerQuery = query.toLowerCase();
  return files.filter(file => 
    file.fileName?.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Filter files by date range
 * @param {Array} files - Array of file objects
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Array} Filtered files
 */
export function filterFilesByDateRange(files, startDate, endDate) {
  return files.filter(file => {
    const fileDate = new Date(file.timestamp);
    if (startDate && fileDate < startDate) return false;
    if (endDate && fileDate > endDate) return false;
    return true;
  });
}

/**
 * Filter files by size range
 * @param {Array} files - Array of file objects
 * @param {number} minSize - Minimum size in bytes
 * @param {number} maxSize - Maximum size in bytes
 * @returns {Array} Filtered files
 */
export function filterFilesBySizeRange(files, minSize, maxSize) {
  return files.filter(file => {
    if (minSize && file.fileSize < minSize) return false;
    if (maxSize && file.fileSize > maxSize) return false;
    return true;
  });
}

/**
 * Get file statistics
 * @param {Array} files - Array of file objects
 * @returns {Object} File statistics
 */
export function getFileStatistics(files) {
  const stats = {
    total: files.length,
    byType: {},
    totalSize: 0,
    averageSize: 0,
    dateRange: { earliest: null, latest: null },
    uniqueChats: new Set(),
    uniqueSenders: new Set()
  };
  
  files.forEach(file => {
    // Count by type
    stats.byType[file.type] = (stats.byType[file.type] || 0) + 1;
    
    // Total size
    stats.totalSize += file.fileSize || 0;
    
    // Date range
    const fileDate = new Date(file.timestamp);
    if (!stats.dateRange.earliest || fileDate < stats.dateRange.earliest) {
      stats.dateRange.earliest = fileDate;
    }
    if (!stats.dateRange.latest || fileDate > stats.dateRange.latest) {
      stats.dateRange.latest = fileDate;
    }
    
    // Unique chats and senders
    if (file.chatId) stats.uniqueChats.add(file.chatId);
    if (file.sender) stats.uniqueSenders.add(file.sender);
  });
  
  stats.averageSize = files.length > 0 ? stats.totalSize / files.length : 0;
  stats.uniqueChats = stats.uniqueChats.size;
  stats.uniqueSenders = stats.uniqueSenders.size;
  
  return stats;
}

export default {
  extractFilesFromMessages,
  indexFilesByType,
  indexFilesByDate,
  indexFilesByChat,
  indexFilesBySender,
  createFileIndex,
  searchFilesByName,
  filterFilesByDateRange,
  filterFilesBySizeRange,
  getFileStatistics
};

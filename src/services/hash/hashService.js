/**
 * Hash Service - SHA-256 hashing for duplicate detection
 * Uses Web Crypto API for efficient client-side hashing
 */

/**
 * Calculate SHA-256 hash of a file
 * @param {Blob} blob - The file blob
 * @returns {Promise<string>} Hex string of the hash
 */
export async function calculateFileHash(blob) {
  const arrayBuffer = await blob.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Calculate hash of a string
 * @param {string} text - The text to hash
 * @returns {Promise<string>} Hex string of the hash
 */
export async function calculateTextHash(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Calculate hash of message content (text + attachments)
 * @param {Object} message - Message object
 * @returns {Promise<string>} Hex string of the hash
 */
export async function calculateMessageHash(message) {
  const parts = [];
  
  // Add text content
  if (message.text) {
    parts.push(message.text);
  }
  
  // Add sender and timestamp for uniqueness
  parts.push(message.sender || '');
  parts.push(message.timestamp || '');
  
  // If attachments exist, add their hashes
  if (message.attachments && message.attachments.length > 0) {
    for (const attachment of message.attachments) {
      if (attachment.blob) {
        const fileHash = await calculateFileHash(attachment.blob);
        parts.push(fileHash);
      } else if (attachment.url) {
        parts.push(attachment.url);
      }
    }
  }
  
  return await calculateTextHash(parts.join('|'));
}

/**
 * Find duplicates in an array of files
 * @param {Array} files - Array of file objects with blob
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Duplicate groups
 */
export async function findDuplicateFiles(files, onProgress) {
  const hashMap = new Map();
  const duplicates = {};
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    if (!file.blob) continue;
    
    const hash = await calculateFileHash(file.blob);
    
    if (hashMap.has(hash)) {
      const existingFile = hashMap.get(hash);
      if (!duplicates[hash]) {
        duplicates[hash] = [existingFile];
      }
      duplicates[hash].push(file);
    } else {
      hashMap.set(hash, file);
    }
    
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: files.length,
        percentage: Math.round(((i + 1) / files.length) * 100)
      });
    }
  }
  
  return duplicates;
}

/**
 * Find duplicate messages
 * @param {Array} messages - Array of message objects
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Duplicate groups
 */
export async function findDuplicateMessages(messages, onProgress) {
  const hashMap = new Map();
  const duplicates = {};
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const hash = await calculateMessageHash(message);
    
    if (hashMap.has(hash)) {
      const existingMessage = hashMap.get(hash);
      if (!duplicates[hash]) {
        duplicates[hash] = [existingMessage];
      }
      duplicates[hash].push(message);
    } else {
      hashMap.set(hash, message);
    }
    
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: messages.length,
        percentage: Math.round(((i + 1) / messages.length) * 100)
      });
    }
  }
  
  return duplicates;
}

/**
 * Filter out duplicates from an array
 * @param {Array} items - Array of items to filter
 * @param {string} type - 'file' or 'message'
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Array>} Filtered array without duplicates
 */
export async function removeDuplicates(items, type = 'file', onProgress) {
  const hashMap = new Map();
  const uniqueItems = [];
  
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let hash;
    
    if (type === 'file' && item.blob) {
      hash = await calculateFileHash(item.blob);
    } else if (type === 'message') {
      hash = await calculateMessageHash(item);
    } else {
      uniqueItems.push(item);
      continue;
    }
    
    if (!hashMap.has(hash)) {
      hashMap.set(hash, true);
      uniqueItems.push(item);
    }
    
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: items.length,
        percentage: Math.round(((i + 1) / items.length) * 100)
      });
    }
  }
  
  return uniqueItems;
}

/**
 * Get duplicate statistics
 * @param {Object} duplicates - Duplicate groups from findDuplicateFiles/Message
 * @returns {Object} Statistics
 */
export function getDuplicateStatistics(duplicates) {
  const groups = Object.values(duplicates);
  const totalDuplicates = groups.reduce((sum, group) => sum + group.length, 0);
  const uniqueItems = groups.length;
  const spaceSaved = groups.reduce((sum, group) => {
    const size = group[0]?.fileSize || 0;
    return sum + (size * (group.length - 1));
  }, 0);
  
  return {
    duplicateGroups: uniqueItems,
    totalDuplicateItems: totalDuplicates,
    itemsRemoved: totalDuplicates - uniqueItems,
    spaceSavedBytes: spaceSaved,
    spaceSavedMB: spaceSaved / (1024 * 1024)
  };
}

export default {
  calculateFileHash,
  calculateTextHash,
  calculateMessageHash,
  findDuplicateFiles,
  findDuplicateMessages,
  removeDuplicates,
  getDuplicateStatistics
};

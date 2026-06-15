/**
 * Media Matcher for WhatsApp ZIP imports
 * Matches media files to messages based on timestamp proximity
 */

import { isAnimatedWebP } from '../../utils/fileUtils';

// Time tolerance in milliseconds for matching (5 seconds)
const TIME_TOLERANCE = 5000;

/**
 * Find the best matching media file for a message
 * @param {Object} message - The message to match
 * @param {Array} mediaFiles - Available media files
 * @param {Set} usedMediaFiles - Set of already used media file indices
 * @returns {Object|null} Matched media file or null
 */
function findMatchingMedia(message, mediaFiles, usedMediaFiles) {
  if (!message.hasMedia) {
    return null;
  }
  
  // First try to match by attachment name (most accurate)
  if (message.attachmentName) {
    const exactMatch = mediaFiles
      .map((media, index) => ({ ...media, index }))
      .find(media => 
        media.filename === message.attachmentName && 
        !usedMediaFiles.has(media.index)
      );
    
    if (exactMatch) {
      return exactMatch;
    }
  }
  
  // Fallback: match by type if no exact name match
  const mediaType = message.type;
  
  // Find media files of the correct type that haven't been used
  const candidates = mediaFiles
    .map((media, index) => ({ ...media, index }))
    .filter(media => 
      media.type === mediaType && 
      !usedMediaFiles.has(media.index)
    );
  
  if (candidates.length === 0) {
    return null;
  }
  
  // If message has timestamp, try to match by time
  if (message.timestamp) {
    const messageTime = new Date(message.timestamp).getTime();
    const withTimestamps = candidates.filter(m => m.hasTimestamp);
    
    if (withTimestamps.length > 0) {
      // Find the media file with timestamp closest to message timestamp
      let bestMatch = null;
      let minDiff = Infinity;
      
      for (const media of withTimestamps) {
        const mediaTime = media.timestamp.getTime();
        const diff = Math.abs(messageTime - mediaTime);
        
        if (diff < minDiff && diff <= TIME_TOLERANCE) {
          minDiff = diff;
          bestMatch = media;
        }
      }
      
      return bestMatch;
    }
  }
  
  // If no timestamps, use the first available of the correct type
  return candidates[0];
}

/**
 * Match media files to messages
 * @param {Array} messages - Parsed messages from TXT
 * @param {Array} mediaFiles - Extracted media files from ZIP
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Array>} Messages with attached media
 */
export async function matchMediaToMessages(messages, mediaFiles, onProgress) {
  const usedMediaFiles = new Set();
  const matchedMessages = [];
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const matchedMedia = findMatchingMedia(message, mediaFiles, usedMediaFiles);
    
    if (matchedMedia) {
      usedMediaFiles.add(matchedMedia.index);
      
      // Check if WebP sticker is animated
      let isAnimated = false;
      if (matchedMedia.type === 'sticker' && matchedMedia.filename.toLowerCase().endsWith('.webp')) {
        console.log('Checking if sticker is animated:', matchedMedia.filename);
        isAnimated = await isAnimatedWebP(matchedMedia.blob);
        console.log('Sticker isAnimated result:', isAnimated, 'for file:', matchedMedia.filename);
      }
      
      // Convert blob to base64 for storage in IndexedDB
      const reader = new FileReader();
      const base64Promise = new Promise((resolve) => {
        reader.onload = () => {
          const base64 = reader.result.split(',')[1]; // Remove data URL prefix
          resolve(base64);
        };
        reader.readAsDataURL(matchedMedia.blob);
      });
      
      const base64 = await base64Promise;
      
      matchedMessages.push({
        ...message,
        attachments: [{
          id: `attachment-${message.id}`,
          messageId: message.id,
          type: matchedMedia.type,
          isAnimated: isAnimated, // Track if sticker is animated
          url: null, // Will be created when loading from IndexedDB
          fileName: matchedMedia.filename,
          fileSize: matchedMedia.size,
          mimeType: matchedMedia.mimeType,
          blobData: base64, // Store base64 data
          blob: matchedMedia.blob // Keep reference for export
        }]
      });
    } else {
      // Message has media reference but no matching file
      if (message.hasMedia) {
        matchedMessages.push({
          ...message,
          attachments: [{
            id: `attachment-${message.id}-missing`,
            messageId: message.id,
            type: message.mediaType,
            url: null,
            fileName: `${message.mediaType} omitido`,
            fileSize: 0,
            mimeType: null,
            missing: true
          }]
        });
      } else {
        matchedMessages.push(message);
      }
    }
    
    // Progress callback
    if (onProgress && i % 100 === 0) {
      onProgress({
        stage: 'matching',
        processed: i,
        total: messages.length,
        percentage: Math.round((i / messages.length) * 100)
      });
    }
  }
  
  if (onProgress) {
    onProgress({
      stage: 'matching',
      processed: messages.length,
      total: messages.length,
      percentage: 100
    });
  }
  
  return matchedMessages;
}

/**
 * Get statistics about media matching
 * @param {Array} messages - Messages with attachments
 * @param {Array} mediaFiles - Original media files
 * @returns {Object} Statistics
 */
export function getMatchingStats(messages, mediaFiles) {
  const mediaMessages = messages.filter(m => m.hasMedia);
  const matchedMessages = messages.filter(m => 
    m.attachments && m.attachments.length > 0 && !m.attachments[0].missing
  );
  const unmatchedMessages = mediaMessages.length - matchedMessages.length;
  const unusedMedia = mediaFiles.length - matchedMessages.length;
  
  return {
    totalMediaMessages: mediaMessages.length,
    matchedMedia: matchedMessages.length,
    unmatchedMedia: unmatchedMessages,
    totalMediaFiles: mediaFiles.length,
    unusedMediaFiles: unusedMedia
  };
}

/**
 * Clean up Blob URLs to free memory
 * @param {Array} messages - Messages with Blob URLs
 */
export function cleanupBlobUrls(messages) {
  for (const message of messages) {
    if (message.attachments) {
      for (const attachment of message.attachments) {
        if (attachment.url && attachment.url.startsWith('blob:')) {
          URL.revokeObjectURL(attachment.url);
        }
      }
    }
  }
}

export default {
  matchMediaToMessages,
  getMatchingStats,
  cleanupBlobUrls
};

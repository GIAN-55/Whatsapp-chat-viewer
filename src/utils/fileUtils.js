/**
 * File Utilities - Pure functions for file operations
 */

/**
 * Check if a WebP file is animated
 * @param {Blob|ArrayBuffer} file - File to check
 * @returns {Promise<boolean>} True if animated
 */
export async function isAnimatedWebP(file) {
  try {
    let buffer;
    
    if (file instanceof Blob) {
      buffer = await file.arrayBuffer();
    } else if (file instanceof ArrayBuffer) {
      buffer = file;
    } else {
      return false;
    }
    
    if (buffer.byteLength < 12) {
      return false;
    }
    
    const view = new DataView(buffer);
    
    // Check RIFF header (little-endian "RIFF")
    const riff = view.getUint32(0, true);
    if (riff !== 0x46464952) { // "RIFF"
      return false;
    }
    
    // Check WebP signature (little-endian "WEBP")
    const webp = view.getUint32(8, true);
    if (webp !== 0x50424557) { // "WEBP"
      return false;
    }
    
    // Get file size from RIFF header
    const fileSize = view.getUint32(4, true) + 8;
    
    // Look for ANIM chunk (indicates animated WebP)
    // ANIM chunk identifier: 0x4D494E41 (little-endian "ANIM")
    // We need to search through the chunks after the header
    // WebP chunk structure: [4 bytes chunk ID][4 bytes chunk size][chunk data]
    let offset = 12; // Start after RIFF header (12 bytes)
    let hasAnim = false;
    let hasAlpha = false;
    let vp8xCount = 0;
    
    while (offset < Math.min(buffer.byteLength, fileSize) - 8) {
      const chunkId = view.getUint32(offset, true);
      const chunkSize = view.getUint32(offset + 4, true);
      
      if (chunkId === 0x4D494E41) { // "ANIM"
        hasAnim = true;
      }
      
      if (chunkId === 0x414C5048) { // "ALPH"
        hasAlpha = true;
      }
      
      // Count VP8X chunks - multiple VP8X chunks might indicate animation
      if (chunkId === 0x58503856) { // "VP8X"
        vp8xCount++;
      }
      
      // Move to next chunk (chunk ID + chunk size + 4 bytes for chunk size field)
      offset += 8 + chunkSize;
      
      // Pad to next even boundary (chunks are aligned on 2-byte boundaries)
      if (chunkSize % 2 !== 0) {
        offset += 1;
      }
    }
    
    // Animated WebP must have ANIM chunk
    if (hasAnim) {
      return true;
    }
    
    // WhatsApp animated stickers might have multiple VP8X chunks instead of ANIM
    if (vp8xCount > 1) {
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error checking if WebP is animated:', error);
    return false;
  }
}

/**
 * Get file extension from filename
 * @param {string} filename - File name
 * @returns {string} File extension
 */
export function getFileExtension(filename) {
  if (!filename) return '';
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

/**
 * Get file icon based on type
 * @param {string} type - File type
 * @returns {string} Icon name
 */
export function getFileIcon(type) {
  const iconMap = {
    image: 'image',
    video: 'video',
    audio: 'music',
    document: 'file-text',
    sticker: 'smile',
    gif: 'gif',
    link: 'link'
  };
  
  return iconMap[type] || 'file';
}

/**
 * Check if file is an image
 * @param {string} type - File type
 * @returns {boolean} True if image
 */
export function isImage(type) {
  return type === 'image';
}

/**
 * Check if file is a video
 * @param {string} type - File type
 * @returns {boolean} True if video
 */
export function isVideo(type) {
  return type === 'video';
}

/**
 * Check if file is an audio
 * @param {string} type - File type
 * @returns {boolean} True if audio
 */
export function isAudio(type) {
  return type === 'audio';
}

/**
 * Check if file is a document
 * @param {string} type - File type
 * @returns {boolean} True if document
 */
export function isDocument(type) {
  return type === 'document';
}

/**
 * Check if file is a sticker
 * @param {string} type - File type
 * @returns {boolean} True if sticker
 */
export function isSticker(type) {
  return type === 'sticker';
}

/**
 * Check if file is a gif
 * @param {string} type - File type
 * @returns {boolean} True if gif
 */
export function isGif(type) {
  return type === 'gif';
}

/**
 * Get MIME type from file extension
 * @param {string} extension - File extension
 * @returns {string} MIME type
 */
export function getMimeType(extension) {
  const mimeMap = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    mp4: 'video/mp4',
    webm: 'video/webm',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    txt: 'text/plain'
  };
  
  return mimeMap[extension.toLowerCase()] || 'application/octet-stream';
}

export default {
  getFileExtension,
  getFileIcon,
  isImage,
  isVideo,
  isAudio,
  isDocument,
  isSticker,
  isGif,
  getMimeType,
  isAnimatedWebP
};

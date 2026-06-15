/**
 * File Utilities - Pure functions for file operations
 */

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
  getMimeType
};

/**
 * File Exporter - Handles individual file downloads
 */
import JSZip from 'jszip';

/**
 * Download a single file
 * @param {Blob} blob - The file blob
 * @param {string} filename - The filename to save as
 */
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Download multiple files individually
 * @param {Array} files - Array of { blob, filename } objects
 * @param {Function} onProgress - Progress callback
 */
export async function downloadMultipleFiles(files, onProgress) {
  for (let i = 0; i < files.length; i++) {
    const { blob, filename } = files[i];
    downloadFile(blob, filename);
    
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: files.length,
        percentage: Math.round(((i + 1) / files.length) * 100)
      });
    }
    
    // Small delay between downloads to prevent browser blocking
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

/**
 * Convert data URL to Blob
 * @param {string} dataUrl - The data URL
 * @returns {Blob} The blob
 */
export function dataUrlToBlob(dataUrl) {
  const arr = dataUrl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Convert base64 string to Blob
 * @param {string} base64 - The base64 string
 * @param {string} mimeType - The MIME type
 * @returns {Blob} The blob
 */
export function base64ToBlob(base64, mimeType) {
  const byteCharacters = atob(base64);
  const byteArrays = [];
  const sliceSize = 512;

  for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
    const slice = byteCharacters.slice(offset, offset + sliceSize);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: mimeType });
}

/**
 * Get file extension from MIME type
 * @param {string} mimeType - The MIME type
 * @returns {string} The file extension
 */
export function getExtensionFromMimeType(mimeType) {
  const mimeToExt = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'video/mp4': '.mp4',
    'video/quicktime': '.mov',
    'video/x-msvideo': '.avi',
    'video/x-matroska': '.mkv',
    'audio/mpeg': '.mp3',
    'audio/mp3': '.mp3',
    'audio/opus': '.opus',
    'audio/mp4': '.m4a',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-powerpoint': '.ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'text/plain': '.txt'
  };
  return mimeToExt[mimeType] || '.bin';
}

/**
 * Generate unique filename
 * @param {string} baseName - The base filename
 * @param {string} extension - The file extension
 * @param {number} index - Optional index for multiple files
 * @returns {string} Unique filename
 */
export function generateUniqueFilename(baseName, extension, index = null) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  
  if (index !== null) {
    return `${baseName}_${index}_${timestamp}_${random}${extension}`;
  }
  return `${baseName}_${timestamp}_${random}${extension}`;
}

export default {
  downloadFile,
  downloadMultipleFiles,
  dataUrlToBlob,
  base64ToBlob,
  getExtensionFromMimeType,
  generateUniqueFilename
};

/**
 * ZIP Parser for WhatsApp exports
 * Parses ZIP files containing _chat.txt and media files
 */

import JSZip from 'jszip';
import { parseTxtFile } from './txtParser.js';

// Media file extensions and their types
const MEDIA_TYPES = {
  // Images
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.webp': 'image',
  '.gif': 'gif',
  // Videos
  '.mp4': 'video',
  '.mov': 'video',
  '.avi': 'video',
  '.mkv': 'video',
  // Audio
  '.opus': 'audio',
  '.m4a': 'audio',
  '.mp3': 'audio',
  '.wav': 'audio',
  '.ogg': 'audio',
  // Documents
  '.pdf': 'document',
  '.doc': 'document',
  '.docx': 'document',
  '.xls': 'document',
  '.xlsx': 'document',
  '.ppt': 'document',
  '.pptx': 'document',
  '.txt': 'document'
};

/**
 * Detect media type from filename
 */
function getMediaTypeFromFilename(filename) {
  const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'));
  return MEDIA_TYPES[ext] || null;
}

/**
 * Parse media filename pattern: [ID]-[TYPE]-[DATE]-[TIME].[EXT]
 * Example: SA-IMG-2025-01-15-14-30-45.jpg
 */
function parseMediaFilename(filename) {
  // Remove extension
  const nameWithoutExt = filename.slice(0, filename.lastIndexOf('.'));
  
  // Try to match pattern: ID-TYPE-YYYY-MM-DD-HH-MM-SS
  const pattern = /^.+?-(IMG|VID|AUD|STK|DOC|GIF)-(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})-(\d{2})$/;
  const match = nameWithoutExt.match(pattern);
  
  if (match) {
    const [, type, year, month, day, hour, minute, second] = match;
    const timestamp = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hour),
      parseInt(minute),
      parseInt(second)
    );
    
    return {
      type: type,
      timestamp: timestamp,
      hasTimestamp: true
    };
  }
  
  // Fallback: just return the media type from extension
  return {
    type: getMediaTypeFromFilename(filename),
    timestamp: null,
    hasTimestamp: false
  };
}

/**
 * Parse WhatsApp ZIP file
 * @param {File|Blob} zipFile - The ZIP file to parse
 * @param {Object} options - Parsing options
 * @param {Date} options.startDate - Optional start date filter
 * @param {Date} options.endDate - Optional end date filter
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<Object>} Parsed chat data with media files
 */
export async function parseZipFile(zipFile, options = {}) {
  const { startDate, endDate, onProgress } = options;
  
  if (onProgress) {
    onProgress({ stage: 'reading', percentage: 0 });
  }
  
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(zipFile);
  
  if (onProgress) {
    onProgress({ stage: 'reading', percentage: 20 });
  }
  
  // Find the chat file
  let chatFile = null;
  let chatFileName = null;
  
  for (const [filename, file] of Object.entries(zipContent.files)) {
    // Check for _chat.txt in any location (root or subdirectories)
    if (filename.endsWith('_chat.txt')) {
      chatFile = file;
      chatFileName = filename;
      break;
    }
    // Fallback: any .txt file in root
    if (filename.endsWith('.txt') && !filename.includes('/')) {
      chatFile = file;
      chatFileName = filename;
    }
  }
  
  if (!chatFile) {
    throw new Error('No chat file found in ZIP archive. Expected _chat.txt file.');
  }
  
  // Parse the chat file
  const chatContent = await chatFile.async('string');
  
  if (onProgress) {
    onProgress({ stage: 'analyzing', percentage: 40 });
  }
  
  const parsedChat = parseTxtFile(chatContent, { startDate, endDate });
  
  if (onProgress) {
    onProgress({ stage: 'analyzing', percentage: 50 });
  }
  
  // Extract media files
  const mediaFiles = [];
  let processedFiles = 0;
  const totalFiles = Object.keys(zipContent.files).length;
  
  for (const [filename, file] of Object.entries(zipContent.files)) {
    // Skip directories and the chat file
    if (file.dir || filename === chatFileName) {
      processedFiles++;
      continue;
    }
    
    // Get media type
    const mediaType = getMediaTypeFromFilename(filename);
    if (!mediaType) {
      processedFiles++;
      continue;
    }
    
    // Parse filename for timestamp
    const parsedFilename = parseMediaFilename(filename);
    
    // Extract just the base filename (without path) for matching
    const baseFilename = filename.split('/').pop().split('\\').pop();
    
    // Read file as blob
    const blob = await file.async('blob');
    
    mediaFiles.push({
      filename: baseFilename, // Use base filename for matching
      originalFilename: filename, // Keep original for reference
      blob: blob,
      type: mediaType,
      timestamp: parsedFilename.timestamp,
      hasTimestamp: parsedFilename.hasTimestamp,
      size: blob.size,
      mimeType: blob.type
    });
    
    processedFiles++;
    
    if (onProgress && processedFiles % 10 === 0) {
      onProgress({
        stage: 'extracting',
        percentage: 50 + Math.round((processedFiles / totalFiles) * 40),
        processed: processedFiles,
        total: totalFiles
      });
    }
  }
  
  if (onProgress) {
    onProgress({ stage: 'extracting', percentage: 90 });
  }
  
  return {
    ...parsedChat,
    mediaFiles: mediaFiles,
    mediaFileCount: mediaFiles.length,
    sourceType: 'zip'
  };
}

/**
 * Parse ZIP file in chunks for large archives
 * @param {File|Blob} zipFile - The ZIP file to parse
 * @param {Object} options - Parsing options
 * @returns {AsyncGenerator} Generator yielding parsed chunks
 */
export async function* parseZipFileInChunks(zipFile, options = {}) {
  const { startDate, endDate } = options;
  
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(zipFile);
  
  // Find chat file
  let chatFile = null;
  let chatFileName = null;
  
  for (const [filename, file] of Object.entries(zipContent.files)) {
    if (filename.endsWith('.txt') && !filename.includes('/')) {
      chatFile = file;
      chatFileName = filename;
      break;
    }
    if (filename.endsWith('_chat.txt')) {
      chatFile = file;
      chatFileName = filename;
      break;
    }
  }
  
  if (!chatFile) {
    throw new Error('No chat file found in ZIP archive');
  }
  
  // Yield chat parsing progress
  yield { stage: 'reading_chat', progress: 10 };
  
  const chatContent = await chatFile.async('string');
  
  yield { stage: 'parsing_chat', progress: 30 };
  
  const parsedChat = parseTxtFile(chatContent, { startDate, endDate });
  
  yield { stage: 'chat_parsed', progress: 50, data: parsedChat };
  
  // Extract media files in chunks
  const mediaFiles = [];
  const files = Object.entries(zipContent.files)
    .filter(([filename, file]) => !file.dir && filename !== chatFileName);
  
  const chunkSize = 20;
  const totalChunks = Math.ceil(files.length / chunkSize);
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * chunkSize;
    const end = Math.min(start + chunkSize, files.length);
    const chunkFiles = files.slice(start, end);
    
    for (const [filename, file] of chunkFiles) {
      const mediaType = getMediaTypeFromFilename(filename);
      if (!mediaType) continue;
      
      const parsedFilename = parseMediaFilename(filename);
      
      // Extract just the base filename (without path) for matching
      const baseFilename = filename.split('/').pop().split('\\').pop();
      
      const blob = await file.async('blob');
      
      mediaFiles.push({
        filename: baseFilename, // Use base filename for matching
        originalFilename: filename, // Keep original for reference
        blob: blob,
        type: mediaType,
        timestamp: parsedFilename.timestamp,
        hasTimestamp: parsedFilename.hasTimestamp,
        size: blob.size,
        mimeType: blob.type
      });
    }
    
    yield {
      stage: 'extracting_media',
      chunkIndex,
      totalChunks,
      progress: 50 + Math.round(((chunkIndex + 1) / totalChunks) * 40),
      mediaFiles: mediaFiles.slice() // Copy of current media files
    };
  }
  
  yield {
    stage: 'complete',
    progress: 100,
    data: {
      ...parsedChat,
      mediaFiles: mediaFiles,
      mediaFileCount: mediaFiles.length,
      sourceType: 'zip'
    }
  };
}

export default {
  parseZipFile,
  parseZipFileInChunks
};

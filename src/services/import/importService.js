/**
 * Import Service - Main orchestration for WhatsApp imports
 * Coordinates parsing, media matching, and data preparation
 */

import { parseTxtFile } from './txtParser.js';
import { parseZipFile } from './zipParser.js';
import { matchMediaToMessages, getMatchingStats } from './mediaMatcher.js';

// Import stages
const IMPORT_STAGES = {
  READING: 'reading',
  ANALYZING: 'analyzing',
  INDEXING_MESSAGES: 'indexing_messages',
  INDEXING_MULTIMEDIA: 'indexing_multimedia',
  GENERATING_VIEWS: 'generating_views',
  COMPLETE: 'complete',
  ERROR: 'error'
};

/**
 * Detect file type from file object
 * @param {File} file - The file to check
 * @returns {string} 'txt' or 'zip'
 */
export function detectFileType(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  if (extension === 'txt') return 'txt';
  if (extension === 'zip') return 'zip';
  throw new Error(`Unsupported file type: ${extension}`);
}

/**
 * Import a WhatsApp TXT file
 * @param {File} file - The TXT file to import
 * @param {Object} options - Import options
 * @returns {Promise<Object>} Imported chat data
 */
export async function importTxtFile(file, options = {}) {
  const { startDate, endDate, onProgress, chatName, isGroup } = options;
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.READING, percentage: 0, message: 'Reading file...' });
  }
  
  const content = await file.text();
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.ANALYZING, percentage: 20, message: 'Analyzing content...' });
  }
  
  // Parse txt content using robust parser
  const parsedChat = parseTxtFile(content, { startDate, endDate });
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.INDEXING_MESSAGES, percentage: 50, message: 'Processing messages...' });
  }
  
  const chatId = generateChatId(file.name);
  
  // Convert parsed messages into app format
  const messages = parsedChat.messages.map(message => ({
    ...message,
    chatId,
    isSent: false,
    isImported: true,
    attachments: message.attachments || []
  }));
  
  // Apply date filters if specified
  let filteredMessages = messages;
  if (startDate || endDate) {
    filteredMessages = messages.filter(msg => {
      if (!msg.timestamp) return false;
      const msgDate = new Date(msg.timestamp);
      if (startDate && msgDate < new Date(startDate)) return false;
      if (endDate && msgDate > new Date(endDate)) return false;
      return true;
    });
  }
  
  // Extract participants
  const participants = extractParticipants(filteredMessages);
  
  // Use provided isGroup option or detect automatically
  const detectedIsGroup = participants.length > 1;
  const finalIsGroup = isGroup !== undefined ? isGroup : detectedIsGroup;
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.GENERATING_VIEWS, percentage: 90, message: 'Generating views...' });
  }
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.COMPLETE, percentage: 100, message: 'Import complete' });
  }
  
  return {
    id: chatId,
    name: chatName || parsedChat.chatName || extractChatName(filteredMessages, participants),
    isGroup: finalIsGroup,
    participants: participants,
    messages: filteredMessages,
    messageCount: filteredMessages.length,
    fileCount: 0,
    sourceType: 'txt',
    sourceFile: file.name,
    importDate: new Date().toISOString(),
    dateRange: { startDate, endDate },
    parserInfo: {
      parserName: 'txtParser',
      confidence: 1,
      metadata: {
        messageCount: parsedChat.messageCount,
        participants: parsedChat.participants
      }
    }
  };
}

/**
 * Import a WhatsApp ZIP file
 * @param {File} file - The ZIP file to import
 * @param {Object} options - Import options
 * @returns {Promise<Object>} Imported chat data
 */
export async function importZipFile(file, options = {}) {
  const { startDate, endDate, onProgress, chatName } = options;
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.READING, percentage: 0, message: 'Reading file...' });
  }
  
  const parsedData = await parseZipFile(file, { 
    startDate, 
    endDate, 
    onProgress: (p) => {
      if (onProgress) {
        const stageMap = {
          reading: IMPORT_STAGES.READING,
          analyzing: IMPORT_STAGES.ANALYZING,
          extracting: IMPORT_STAGES.INDEXING_MULTIMEDIA
        };
        onProgress({
          stage: stageMap[p.stage] || p.stage,
          percentage: p.percentage,
          message: getStageMessage(p.stage),
          processed: p.processed,
          total: p.total
        });
      }
    }
  });
  
  if (onProgress) {
    onProgress({ 
      stage: IMPORT_STAGES.INDEXING_MESSAGES, 
      percentage: 50, 
      message: 'Matching media to messages...' 
    });
  }
  
  // Match media files to messages
  const messagesWithMedia = await matchMediaToMessages(
    parsedData.messages,
    parsedData.mediaFiles,
    (p) => {
      if (onProgress) {
        onProgress({
          stage: IMPORT_STAGES.INDEXING_MESSAGES,
          percentage: 50 + (p.percentage * 0.3),
          message: 'Matching media to messages...',
          processed: p.processed,
          total: p.total
        });
      }
    }
  );
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.GENERATING_VIEWS, percentage: 90, message: 'Generating views...' });
  }
  
  // Get matching statistics
  const stats = getMatchingStats(messagesWithMedia, parsedData.mediaFiles);
  
  // Convert to application message format
  const messages = convertToAppFormat(messagesWithMedia, file.name);
  
  if (onProgress) {
    onProgress({ stage: IMPORT_STAGES.COMPLETE, percentage: 100, message: 'Import complete' });
  }
  
  return {
    id: generateChatId(file.name),
    name: chatName || parsedData.chatName,
    isGroup: parsedData.isGroup,
    participants: parsedData.participants,
    messages: messages,
    messageCount: messages.length,
    fileCount: stats.matchedMedia,
    sourceType: 'zip',
    sourceFile: file.name,
    importDate: new Date().toISOString(),
    dateRange: { startDate, endDate },
    mediaStats: stats
  };
}

/**
 * Main import function - routes to appropriate parser
 * @param {File} file - The file to import
 * @param {Object} options - Import options
 * @returns {Promise<Object>} Imported chat data
 */
export async function importChat(file, options = {}) {
  const fileType = detectFileType(file);
  
  switch (fileType) {
    case 'txt':
      return importTxtFile(file, options);
    case 'zip':
      return importZipFile(file, options);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Convert parsed messages to application message format
 * @param {Array} parsedMessages - Messages from parser
 * @param {string} sourceFile - Source file name
 * @returns {Array} Application-formatted messages
 */
function convertToAppFormat(parsedMessages, sourceFile) {
  return parsedMessages.map((msg, index) => {
    // For system messages, use 'System' as sender
    // For normal messages, use the actual sender (originalSender or sender)
    const effectiveSender = msg.isSystem ? 'System' : (msg.originalSender || msg.sender);
    
    return {
      id: msg.id,
      chatId: null, // Will be set when chat is created
      text: msg.text,
      sender: effectiveSender,
      originalSender: msg.originalSender, // Keep for reference
      isSent: (msg.originalSender || msg.sender) === 'You' || (msg.originalSender || msg.sender) === 'Tú',
      timestamp: msg.timestamp,
      attachments: msg.attachments || [],
      replyTo: null,
      isDeleted: false,
      isSystem: msg.isSystem,
      isImported: true,
      sourceFile: sourceFile,
      hasLinks: msg.hasLinks,
      links: msg.links || [],
      hasMedia: msg.hasMedia,
      isOmittedMedia: msg.isOmittedMedia,
      attachmentName: msg.attachmentName,
      type: msg.type
    };
  });
}

/**
 * Generate a unique chat ID from file name
 * @param {string} fileName - The file name
 * @returns {string} Unique chat ID
 */
function generateChatId(fileName) {
  const timestamp = Date.now();
  const hash = fileName.split('').reduce((acc, char) => {
    return ((acc << 5) - acc) + char.charCodeAt(0);
  }, 0);
  return `import-${Math.abs(hash)}-${timestamp}`;
}

/**
 * Extract participants from messages
 * @param {Array} messages - The messages to analyze
 * @returns {Array} Unique participant names
 */
function extractParticipants(messages) {
  const participants = new Set();
  let systemCount = 0;
  
  // For very large chats, sample messages to avoid performance issues
  const sampleSize = 10000;
  const messagesToProcess = messages.length > sampleSize 
    ? messages.filter((_, i) => i % Math.floor(messages.length / sampleSize) === 0)
    : messages;
  
  messagesToProcess.forEach(msg => {
    // Include System as a participant so it can be excluded in settings
    if (msg.sender === 'System' || msg.isSystem) {
      participants.add('System');
      systemCount++;
      return;
    }
    
    // Skip self
    if (msg.sender === 'You' || msg.sender === 'Tú') return;
    
    // Check if sender looks like a system action
    const systemPatterns = [
      /cre[óo]/i,
      /cambiaste/i,
      /cambi[óo]/i,
      /añadiste/i,
      /añadi[óo]/i,
      /borraste/i,
      /borr[óo]/i,
      /sali[óo]/i,
      /se añadi[óo]/i
    ];
    
    const isSystemSender = systemPatterns.some(pattern => pattern.test(msg.sender));
    if (isSystemSender) return;
    
    participants.add(msg.sender);
  });
  
  
  // Always include System if there are any system messages
  if (systemCount > 0 && !participants.has('System')) {
    participants.add('System');
  }
  
  return Array.from(participants);
}

/**
 * Extract chat name from messages
 * @param {Array} messages - The messages to analyze
 * @param {Array} participants - The participants
 * @returns {string} Chat name
 */
function extractChatName(messages, participants) {
  // If it's a group, use the first participant as the name
  if (participants.length > 1) {
    return participants[0];
  }
  
  // If single participant, use that
  if (participants.length === 1) {
    return participants[0];
  }
  
  // Fallback to first message sender
  const firstNonSystemMessage = messages.find(msg => !msg.isSystem && msg.sender !== 'System');
  if (firstNonSystemMessage) {
    return firstNonSystemMessage.sender;
  }
  
  // Ultimate fallback
  return 'WhatsApp Chat';
}

/**
 * Get human-readable message for import stage
 * @param {string} stage - The import stage
 * @returns {string} Human-readable message
 */
function getStageMessage(stage) {
  const messages = {
    reading: 'Reading file...',
    analyzing: 'Analyzing content...',
    extracting: 'Extracting media files...',
    indexing_messages: 'Indexing messages...',
    indexing_multimedia: 'Indexing multimedia...',
    generating_views: 'Generating views...',
    complete: 'Import complete',
    error: 'Import failed'
  };
  return messages[stage] || stage;
}

/**
 * Validate file before import
 * @param {File} file - The file to validate
 * @returns {Object} Validation result
 */
export function validateFile(file) {
  const maxSize = 100 * 1024 * 1024; // 100MB
  const validExtensions = ['txt', 'zip'];
  const extension = file.name.split('.').pop().toLowerCase();
  
  if (!validExtensions.includes(extension)) {
    return {
      valid: false,
      error: `Invalid file type. Supported: ${validExtensions.join(', ')}`
    };
  }
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxSize / 1024 / 1024}MB`
    };
  }
  
  if (file.size === 0) {
    return {
      valid: false,
      error: 'File is empty'
    };
  }
  
  return { valid: true };
}

export default {
  importChat,
  importTxtFile,
  importZipFile,
  detectFileType,
  validateFile,
  IMPORT_STAGES
};

/**
 * Main WhatsApp Parser
 * 
 * Orchestrates all 8 stages of the parsing pipeline:
 * 1. Normalization
 * 2. Segmentation
 * 3. Format Detection
 * 4. Structured Parsing
 * 5. Classification
 * 6. Confidence Scoring
 * 7. Error Recovery
 * 8. Performance Optimization
 */

import { normalizeContent, splitIntoLines } from './stage1-normalization.js';
import { segmentMessages } from './stage2-segmentation.js';
import { parseWithAutoDetection } from './stage3-formatDetection.js';
import { ParsedMessage, ParserResult } from './types.js';

/**
 * Main parsing function
 * 
 * @param {string} rawContent - Raw WhatsApp export content
 * @param {Object} options - Parsing options
 * @returns {ParserResult} Parsed messages with metadata
 */
export function parseWhatsAppExport(rawContent, options = {}) {
  const startTime = performance.now();
  
  try {
    // Stage 1: Normalization
    const normalized = normalizeContent(rawContent);
    const lines = splitIntoLines(normalized);
    
    // Stage 2: Segmentation
    const segments = segmentMessages(lines);
    
    // Stage 3: Format Detection + Stage 4: Structured Parsing
    const result = parseWithAutoDetection(segments);
    
    // Stage 6: Confidence Scoring (already done in parsing)
    // Stage 7: Error Recovery (already handled - no exceptions thrown)
    
    const endTime = performance.now();
    const processingTime = endTime - startTime;
    
    // Add performance metadata
    result.metadata = {
      ...result.metadata,
      processingTime,
      linesProcessed: lines.length,
      segmentsProcessed: segments.length,
      messagesParsed: result.messages.length
    };
    
    
    return result;
  } catch (error) {
    console.error('WhatsApp Parser failed:', error);
    
    // Stage 7: Error Recovery - return partial result
    return new ParserResult({
      messages: [],
      parserName: 'ErrorRecovery',
      confidence: 0,
      metadata: {
        error: error.message,
        rawLength: rawContent.length
      }
    });
  }
}

/**
 * Parse with progress callback for large files
 * 
 * @param {string} rawContent - Raw WhatsApp export content
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<ParserResult>} Parsed messages with metadata
 */
export async function parseWhatsAppExportWithProgress(rawContent, onProgress) {
  const startTime = performance.now();
  
  try {
    // Stage 1: Normalization
    onProgress?.({ stage: 'normalization', progress: 10 });
    const normalized = normalizeContent(rawContent);
    const lines = splitIntoLines(normalized);
    
    // Stage 2: Segmentation
    onProgress?.({ stage: 'segmentation', progress: 30 });
    const segments = segmentMessages(lines);
    
    // Stage 3: Format Detection + Stage 4: Structured Parsing
    onProgress?.({ stage: 'parsing', progress: 50 });
    const result = parseWithAutoDetection(segments);
    
    onProgress?.({ stage: 'complete', progress: 100 });
    
    const endTime = performance.now();
    const processingTime = endTime - startTime;
    
    result.metadata = {
      ...result.metadata,
      processingTime,
      linesProcessed: lines.length,
      segmentsProcessed: segments.length,
      messagesParsed: result.messages.length
    };
    
    return result;
  } catch (error) {
    console.error('WhatsApp Parser failed:', error);
    
    return new ParserResult({
      messages: [],
      parserName: 'ErrorRecovery',
      confidence: 0,
      metadata: {
        error: error.message,
        rawLength: rawContent.length
      }
    });
  }
}

/**
 * Convert ParsedMessage to app message format
 * This bridges the new parser with the existing app structure
 */
export function convertToAppMessage(parsedMessage, chatId) {
  const typeMap = {
    'text': 'text',
    'attachment': 'attachment',
    'image': 'image',
    'video': 'video',
    'audio': 'audio',
    'document': 'document',
    'sticker': 'sticker',
    'sticker_omitted': 'sticker',
    'image_omitted': 'image',
    'video_omitted': 'video',
    'audio_omitted': 'audio',
    'document_omitted': 'document',
    'link': 'text',
    'system_encryption': 'system',
    'group_created': 'system',
    'group_description_changed': 'system',
    'group_icon_changed': 'system',
    'group_subject_changed': 'system',
    'group_settings_changed': 'system',
    'member_added': 'system',
    'member_removed': 'system',
    'member_left': 'system',
    'call': 'system',
    'deleted_message': 'text',
    'unknown': 'text'
  };

  const appType = typeMap[parsedMessage.type] || 'text';
  
  // Determine if message has media based on type or attachment name
  const hasMedia = ['image', 'video', 'audio', 'sticker', 'attachment', 'document'].includes(appType) || 
                   parsedMessage.metadata.attachmentName !== null;
  
  return {
    id: parsedMessage.id,
    chatId: chatId,
    text: parsedMessage.content,
    sender: parsedMessage.author || 'System',
    originalSender: parsedMessage.author,
    isSent: false, // Will be set based on mainSender in settings
    timestamp: parsedMessage.timestamp,
    attachments: parsedMessage.metadata.attachmentName ? [{
      url: null,
      name: parsedMessage.metadata.attachmentName
    }] : [],
    replyTo: null,
    isDeleted: parsedMessage.type === 'deleted_message',
    isSystem: appType === 'system',
    isImported: true,
    hasMedia: hasMedia,
    type: appType,
    attachmentName: parsedMessage.metadata.attachmentName || null,
    hasLinks: parsedMessage.type === 'link',
    links: parsedMessage.type === 'link' ? (parsedMessage.content.match(/https?:\/\/\S+/gi) || []) : [],
    confidence: parsedMessage.confidence,
    raw: parsedMessage.raw
  };
}

/**
 * Convert all parsed messages to app format
 */
export function convertToAppMessages(parsedMessages, chatId) {
  return parsedMessages.map(msg => convertToAppMessage(msg, chatId));
}

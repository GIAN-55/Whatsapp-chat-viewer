/**
 * Stage 4: Structured Parsing
 * 
 * Converts message segments to structured format with raw preservation.
 */

import { ParsedMessage, MessageType } from './types.js';
import { classifyMessage, calculateClassificationConfidence } from './stage5-classification.js';

/**
 * Parse date from various WhatsApp formats
 */
function parseDate(dateStr, timeStr) {
  try {
    const [day, month, year] = dateStr.split('-').map(Number);
    const [hours, minutes, seconds] = timeStr.split(':').map(Number);
    
    // Handle 2-digit or 4-digit year
    const fullYear = year < 100 ? (year < 50 ? 2000 + year : 1900 + year) : year;
    
    return new Date(fullYear, month - 1, day, hours, minutes, seconds);
  } catch (error) {
    return null;
  }
}

/**
 * Extract timestamp and author from message header
 * Format: [DD-MM-YY, HH:MM:SS] Author: Content
 * or: [DD-MM-YY HH:MM:SS] Author: Content
 */
function parseHeader(firstLine) {
  // Match the bracket with date/time
  const bracketMatch = firstLine.match(/^\[(\d{1,2}-\d{1,2}-\d{2,4})[,\s]+(\d{1,2}:\d{2}:\d{2})\]/);
  
  if (!bracketMatch) {
    return { timestamp: null, author: null, contentStart: 0 };
  }
  
  const [, dateStr, timeStr] = bracketMatch;
  const timestamp = parseDate(dateStr, timeStr);
  
  // Find the author: everything after the bracket and before the first colon
  const afterBracket = firstLine.substring(bracketMatch[0].length).trim();
  const colonIndex = afterBracket.indexOf(': ');
  
  let author = null;
  let contentStart = bracketMatch[0].length;
  
  if (colonIndex !== -1) {
    author = afterBracket.substring(0, colonIndex).trim();
    contentStart += colonIndex + 2; // +2 for ": "
  } else {
    // No colon found - might be a system message without author
    author = afterBracket;
  }
  
  return { timestamp, author, contentStart };
}

/**
 * Extract attachment name from content
 * Supports multiple formats: <adjunto:...>, (file attached), [Media omitted], etc.
 */
function extractAttachmentName(content) {
  // Try Spanish format: <adjunto:...>
  let match = content.match(/<adjunto:\s*(.+?)>/i);
  if (match) return match[1].trim();
  
  // Try English format: <attached:...>
  match = content.match(/<attached:\s*(.+?)>/i);
  if (match) return match[1].trim();
  
  // Try file extensions at end of line
  match = content.match(/(\S+\.(jpg|jpeg|png|gif|mp4|mov|avi|mkv|opus|ogg|mp3|m4a|aac|pdf|doc|docx|xls|xlsx|ppt|pptx|txt|webp))$/i);
  if (match) return match[1];
  
  // Try Media omitted patterns - still count as attachment
  if (content.match(/imagen omitida|image omitted|video omitido|video omitted|audio omitido|audio omitted|sticker omitido|sticker omitted|documento omitido|document omitted/i)) {
    return 'omitted_media';
  }
  
  return null;
}

/**
 * Parse a single message segment
 */
export function parseMessageSegment(segment, index) {
  const raw = segment.raw;
  const firstLine = segment.lines[0];
  
  // Parse header
  const { timestamp, author, contentStart } = parseHeader(firstLine);
  
  // Extract content (everything after header)
  const fullContent = raw.substring(contentStart).trim();
  
  // Classify message type
  const type = classifyMessage(fullContent);
  
  // Calculate confidence
  const confidence = calculateClassificationConfidence(fullContent, type);
  
  // Extract metadata
  const metadata = {};
  const attachmentName = extractAttachmentName(fullContent);
  if (attachmentName) {
    metadata.attachmentName = attachmentName;
  }
  
  // Clean content for display (remove attachment tags)
  let displayContent = fullContent;
  if (attachmentName) {
    displayContent = '';
  }
  
  return new ParsedMessage({
    id: `msg-${index}`,
    timestamp,
    author,
    content: displayContent,
    raw,
    type,
    confidence,
    metadata
  });
}

/**
 * Parse multiple message segments
 */
export function parseMessageSegments(segments) {
  return segments.map((segment, index) => parseMessageSegment(segment, index));
}

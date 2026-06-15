/**
 * iOS WhatsApp Parser
 * 
 * Handles iOS-specific export formats.
 * Typical format: [DD/MM/YY, HH:MM:SS] Author: Content
 * Note: iOS sometimes uses different date separators
 */

import { ParserResult } from '../types.js';
import { parseMessageSegment } from '../stage4-parsing.js';

/**
 * iOS-specific patterns
 */
const IOS_PATTERNS = {
  // iOS typically uses comma separator, sometimes slash in date
  header: /^\[\d{1,2}[/-]\d{1,2}[/-]\d{2,4},\s+\d{1,2}:\d{2}:\d{2}\]/,
  
  // iOS attachment format (similar to Android)
  attachment: /<attached:\s*.*>/i,
  
  // iOS system messages (English)
  encryption: /Messages and calls are end-to-end encrypted/i,
  groupCreated: /created this group/i
};

/**
 * Check if content matches iOS format
 */
export function matchesIOSFormat(segments) {
  if (segments.length === 0) return 0;
  
  let matches = 0;
  const sampleSize = Math.min(segments.length, 100);
  
  for (let i = 0; i < sampleSize; i++) {
    const segment = segments[i];
    const firstLine = segment.lines[0];
    
    if (IOS_PATTERNS.header.test(firstLine)) {
      matches++;
    }
  }
  
  return matches / sampleSize;
}

/**
 * Parse iOS format
 */
export function parseIOSFormat(segments) {
  const messages = [];
  let successCount = 0;
  
  for (let i = 0; i < segments.length; i++) {
    try {
      const message = parseMessageSegment(segments[i], i);
      messages.push(message);
      successCount++;
    } catch (error) {
      // Continue parsing even if one message fails
      console.warn(`Failed to parse iOS message ${i}:`, error);
    }
  }
  
  const confidence = successCount / segments.length;
  
  return new ParserResult({
    messages,
    parserName: 'IOSParser',
    confidence,
    metadata: {
      totalSegments: segments.length,
      successfulParses: successCount,
      format: 'ios'
    }
  });
}

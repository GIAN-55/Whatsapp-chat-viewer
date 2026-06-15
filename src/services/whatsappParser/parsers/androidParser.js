/**
 * Android WhatsApp Parser
 * 
 * Handles Android-specific export formats.
 * Typical format: [DD-MM-YY, HH:MM:SS] Author: Content
 */

import { ParserResult, ParsedMessage, MessageType } from '../types.js';
import { parseMessageSegment } from '../stage4-parsing.js';

/**
 * Android-specific patterns
 */
const ANDROID_PATTERNS = {
  // Android typically uses comma separator
  header: /^\[\d{1,2}-\d{1,2}-\d{2,4},\s+\d{1,2}:\d{2}:\d{2}\]/,
  
  // Android attachment format
  attachment: /<adjunto:\s*.*>/i,
  
  // Android system messages
  encryption: /Los mensajes y las llamadas están cifrados/i,
  groupCreated: /Creaste el grupo/i
};

/**
 * Check if content matches Android format
 */
export function matchesAndroidFormat(segments) {
  if (segments.length === 0) return 0;
  
  let matches = 0;
  const sampleSize = Math.min(segments.length, 100);
  
  for (let i = 0; i < sampleSize; i++) {
    const segment = segments[i];
    const firstLine = segment.lines[0];
    
    if (ANDROID_PATTERNS.header.test(firstLine)) {
      matches++;
    }
  }
  
  return matches / sampleSize;
}

/**
 * Parse Android format
 */
export function parseAndroidFormat(segments) {
  const messages = [];
  let successCount = 0;
  
  for (let i = 0; i < segments.length; i++) {
    try {
      const message = parseMessageSegment(segments[i], i);
      messages.push(message);
      successCount++;
    } catch (error) {
      // Continue parsing even if one message fails
      console.warn(`Failed to parse Android message ${i}:`, error);
    }
  }
  
  const confidence = successCount / segments.length;
  
  return new ParserResult({
    messages,
    parserName: 'AndroidParser',
    confidence,
    metadata: {
      totalSegments: segments.length,
      successfulParses: successCount,
      format: 'android'
    }
  });
}

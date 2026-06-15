/**
 * Legacy WhatsApp Parser
 * 
 * Handles older WhatsApp export formats.
 * More tolerant to variations and edge cases.
 */

import { ParserResult } from '../types.js';
import { parseMessageSegment } from '../stage4-parsing.js';

/**
 * Legacy patterns (more permissive)
 */
const LEGACY_PATTERNS = {
  // Very permissive header pattern
  header: /^\[.*?\].*?:/,
  
  // Various attachment formats
  attachment: /<.*?>/i,
  
  // Generic system message patterns
  system: /cifrado|encrypted|grupo|group|añadiste|added|salió|left/i
};

/**
 * Check if content matches legacy format
 */
export function matchesLegacyFormat(segments) {
  if (segments.length === 0) return 0;
  
  let matches = 0;
  const sampleSize = Math.min(segments.length, 100);
  
  for (let i = 0; i < sampleSize; i++) {
    const segment = segments[i];
    const firstLine = segment.lines[0];
    
    if (LEGACY_PATTERNS.header.test(firstLine)) {
      matches++;
    }
  }
  
  return matches / sampleSize;
}

/**
 * Parse legacy format
 */
export function parseLegacyFormat(segments) {
  const messages = [];
  let successCount = 0;
  
  for (let i = 0; i < segments.length; i++) {
    try {
      const message = parseMessageSegment(segments[i], i);
      messages.push(message);
      successCount++;
    } catch (error) {
      // Continue parsing even if one message fails
      console.warn(`Failed to parse legacy message ${i}:`, error);
    }
  }
  
  const confidence = successCount / segments.length;
  
  return new ParserResult({
    messages,
    parserName: 'LegacyParser',
    confidence,
    metadata: {
      totalSegments: segments.length,
      successfulParses: successCount,
      format: 'legacy'
    }
  });
}

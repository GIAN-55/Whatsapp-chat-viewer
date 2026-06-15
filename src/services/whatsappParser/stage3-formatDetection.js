/**
 * Stage 3: Format Detection
 * 
 * Automatically selects the best parser based on confidence scores.
 * No manual configuration required.
 */

import { ParserResult } from './types.js';
import { matchesAndroidFormat, parseAndroidFormat } from './parsers/androidParser.js';
import { matchesIOSFormat, parseIOSFormat } from './parsers/iosParser.js';
import { matchesLegacyFormat, parseLegacyFormat } from './parsers/legacyParser.js';

/**
 * Available parsers with their matching functions
 */
const PARSERS = [
  {
    name: 'AndroidParser',
    matches: matchesAndroidFormat,
    parse: parseAndroidFormat
  },
  {
    name: 'IOSParser',
    matches: matchesIOSFormat,
    parse: parseIOSFormat
  },
  {
    name: 'LegacyParser',
    matches: matchesLegacyFormat,
    parse: parseLegacyFormat
  }
];

/**
 * Detect the best parser for the given segments
 */
export function detectBestParser(segments) {
  if (segments.length === 0) {
    return PARSERS[2]; // Default to legacy parser
  }

  const scores = [];

  // Score each parser
  for (const parser of PARSERS) {
    const matchScore = parser.matches(segments);
    scores.push({
      parser,
      score: matchScore
    });
  }

  // Sort by score (highest first)
  scores.sort((a, b) => b.score - a.score);

  // Return the best parser
  const best = scores[0];
  
  return best.parser;
}

/**
 * Parse with automatic format detection
 */
export function parseWithAutoDetection(segments) {
  const bestParser = detectBestParser(segments);
  return bestParser.parse(segments);
}

/**
 * Parse with all parsers and return the best result
 * This is more expensive but more accurate
 */
export function parseWithAllParsers(segments) {
  const results = [];

  for (const parser of PARSERS) {
    try {
      const result = parser.parse(segments);
      results.push(result);
    } catch (error) {
      console.warn(`Parser ${parser.name} failed:`, error);
    }
  }

  // Sort by confidence
  results.sort((a, b) => b.confidence - a.confidence);

  return results[0] || new ParserResult({
    messages: [],
    parserName: 'None',
    confidence: 0
  });
}

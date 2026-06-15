/**
 * Stage 2: Message Segmentation
 * 
 * Detects message starts and groups multi-line messages correctly.
 * Does NOT use simple split("\n") - uses pattern detection.
 */

import { MessageSegment } from './types.js';

/**
 * Pattern to detect message start
 * Matches formats like:
 * [31-05-26, 16:52:28] Usuario: Hola
 * [02-11-19, 20:00:42] Usuario: Hola
 * [28-05-19 23:25:28] Usuario: Hola
 */
const MESSAGE_START_PATTERN = /^\[\d{1,2}-\d{1,2}-\d{2,4}[,\s]+\d{1,2}:\d{2}:\d{2}\]/;

/**
 * Check if a line appears to be the start of a new message
 */
function isMessageStart(line) {
  return MESSAGE_START_PATTERN.test(line);
}

/**
 * Segment lines into message groups
 * 
 * Groups consecutive lines that belong to the same message.
 * Multi-line messages are correctly grouped.
 */
export function segmentMessages(lines) {
  const segments = [];
  let currentSegmentLines = [];
  let startIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (isMessageStart(line)) {
      // Save previous segment if exists
      if (currentSegmentLines.length > 0) {
        segments.push(new MessageSegment({
          lines: currentSegmentLines,
          startIndex: startIndex,
          endIndex: i - 1
        }));
      }

      // Start new segment
      currentSegmentLines = [line];
      startIndex = i;
    } else {
      // Append to current segment
      currentSegmentLines.push(line);
    }
  }

  // Don't forget the last segment
  if (currentSegmentLines.length > 0) {
    segments.push(new MessageSegment({
      lines: currentSegmentLines,
      startIndex: startIndex,
      endIndex: lines.length - 1
    }));
  }

  return segments;
}

/**
 * Alternative segmentation for edge cases
 * Some exports may have different patterns
 */
export function segmentMessagesRobust(lines) {
  const segments = [];
  let currentSegmentLines = [];
  let startIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip empty lines
    if (line === '') {
      continue;
    }

    if (isMessageStart(line)) {
      // Save previous segment if exists
      if (currentSegmentLines.length > 0) {
        segments.push(new MessageSegment({
          lines: currentSegmentLines,
          startIndex: startIndex,
          endIndex: i - 1
        }));
      }

      // Start new segment
      currentSegmentLines = [line];
      startIndex = i;
    } else if (currentSegmentLines.length > 0) {
      // Append to current segment (continuation of message)
      currentSegmentLines.push(line);
    } else {
      // Orphan line - treat as its own segment
      segments.push(new MessageSegment({
        lines: [line],
        startIndex: i,
        endIndex: i
      }));
    }
  }

  // Don't forget the last segment
  if (currentSegmentLines.length > 0) {
    segments.push(new MessageSegment({
      lines: currentSegmentLines,
      startIndex: startIndex,
      endIndex: lines.length - 1
    }));
  }

  return segments;
}

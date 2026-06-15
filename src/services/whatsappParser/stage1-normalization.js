/**
 * Stage 1: Normalization
 * 
 * Cleans and normalizes WhatsApp export content:
 * - Removes invisible Unicode characters (U+200E, U+200F, BOM)
 * - Normalizes line endings (CRLF -> LF)
 * - Preserves emojis and visible Unicode
 * - Maintains original text integrity
 */

/**
 * Remove invisible Unicode characters from WhatsApp exports
 */
function removeInvisibleUnicode(text) {
  // Remove BOM (Byte Order Mark)
  text = text.replace(/^\uFEFF/, '');
  
  // Remove LRM (Left-to-Right Mark) and RLM (Right-to-Left Mark)
  text = text.replace(/[\u200E\u200F]/g, '');
  
  // Remove other invisible control characters except newlines and tabs
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '');
  
  return text;
}

/**
 * Normalize line endings to LF
 */
function normalizeLineEndings(text) {
  // Convert CRLF to LF
  text = text.replace(/\r\n/g, '\n');
  
  // Convert CR to LF
  text = text.replace(/\r/g, '\n');
  
  return text;
}

/**
 * Remove trailing carriage returns that sometimes appear
 */
function removeTrailingCarriageReturns(text) {
  return text.replace(/\r$/gm, '');
}

/**
 * Main normalization function
 */
export function normalizeContent(rawContent) {
  let normalized = rawContent;
  
  // Step 1: Remove invisible Unicode
  normalized = removeInvisibleUnicode(normalized);
  
  // Step 2: Normalize line endings
  normalized = normalizeLineEndings(normalized);
  
  // Step 3: Remove trailing carriage returns
  normalized = removeTrailingCarriageReturns(normalized);
  
  return normalized;
}

/**
 * Split content into lines while preserving structure
 */
export function splitIntoLines(content) {
  return content.split('\n');
}

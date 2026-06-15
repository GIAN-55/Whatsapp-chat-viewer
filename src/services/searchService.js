/**
 * Search Service - Pure functions for search operations
 * No UI or React dependencies
 */

/**
 * Search messages by keyword
 * @param {Array} messages - Array of message objects
 * @param {string} query - Search query
 * @returns {Array} Matching messages with indices
 */
export function searchMessages(messages, query) {
  if (!query) return [];
  
  const lowerQuery = query.toLowerCase();
  const results = [];
  
  messages.forEach((message, index) => {
    if (message.text?.toLowerCase().includes(lowerQuery)) {
      results.push({
        message,
        index
      });
    }
  });
  
  return results;
}

/**
 * Search files by associated message text
 * @param {Array} files - Array of file objects
 * @param {string} query - Search query
 * @returns {Array} Matching files with indices
 */
export function searchFiles(files, query) {
  if (!query) return [];
  
  const lowerQuery = query.toLowerCase();
  const results = [];
  
  files.forEach((file, index) => {
    if (file.messageText?.toLowerCase().includes(lowerQuery)) {
      results.push({
        file,
        index
      });
    }
  });
  
  return results;
}

/**
 * Highlight search matches in text
 * @param {string} text - Text to highlight
 * @param {string} query - Search query
 * @returns {Array} Array of text segments with highlight info
 */
export function highlightMatches(text, query) {
  if (!text || !query) return [{ text, isMatch: false }];
  
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const segments = [];
  let lastIndex = 0;
  let matchIndex = lowerText.indexOf(lowerQuery);
  
  while (matchIndex !== -1) {
    // Add text before match
    if (matchIndex > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, matchIndex),
        isMatch: false
      });
    }
    
    // Add matched text
    segments.push({
      text: text.slice(matchIndex, matchIndex + query.length),
      isMatch: true
    });
    
    lastIndex = matchIndex + query.length;
    matchIndex = lowerText.indexOf(lowerQuery, lastIndex);
  }
  
  // Add remaining text
  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      isMatch: false
    });
  }
  
  return segments;
}

/**
 * Navigate between search results
 * @param {Array} results - Array of search results
 * @param {number} currentIndex - Current result index
 * @param {string} direction - 'next' or 'previous'
 * @returns {number} New index
 */
export function navigateResults(results, currentIndex, direction) {
  if (results.length === 0) return -1;
  
  if (direction === 'next') {
    return currentIndex < results.length - 1 ? currentIndex + 1 : 0;
  } else if (direction === 'previous') {
    return currentIndex > 0 ? currentIndex - 1 : results.length - 1;
  }
  
  return currentIndex;
}

export default {
  searchMessages,
  searchFiles,
  highlightMatches,
  navigateResults
};

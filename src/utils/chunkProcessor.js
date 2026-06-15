/**
 * Chunk Processor utilities for handling large files
 * Processes data in chunks to prevent UI blocking
 */

/**
 * Process an array in chunks with yielding to main thread
 * @param {Array} array - The array to process
 * @param {Function} processor - Function to process each item
 * @param {Object} options - Processing options
 * @param {number} options.chunkSize - Items per chunk (default: 100)
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<Array>} Processed results
 */
export async function processInChunks(array, processor, options = {}) {
  const { chunkSize = 100, onProgress } = options;
  const results = [];
  const totalChunks = Math.ceil(array.length / chunkSize);
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * chunkSize;
    const end = Math.min(start + chunkSize, array.length);
    const chunk = array.slice(start, end);
    
    // Process the chunk
    const chunkResults = await Promise.all(chunk.map(item => processor(item)));
    results.push(...chunkResults);
    
    // Yield to main thread
    await new Promise(resolve => setTimeout(resolve, 0));
    
    // Progress callback
    if (onProgress) {
      onProgress({
        chunkIndex,
        totalChunks,
        processed: end,
        total: array.length,
        percentage: Math.round((end / array.length) * 100)
      });
    }
  }
  
  return results;
}

/**
 * Read a file in chunks
 * @param {File} file - The file to read
 * @param {Function} onChunk - Callback for each chunk
 * @param {Object} options - Reading options
 * @param {number} options.chunkSize - Chunk size in bytes (default: 1MB)
 * @returns {Promise<void>}
 */
export async function readFileInChunks(file, onChunk, options = {}) {
  const { chunkSize = 1024 * 1024 } = options; // 1MB default
  const fileSize = file.size;
  const totalChunks = Math.ceil(fileSize / chunkSize);
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * chunkSize;
    const end = Math.min(start + chunkSize, fileSize);
    const blob = file.slice(start, end);
    
    const chunkData = await blob.text();
    
    await onChunk({
      data: chunkData,
      chunkIndex,
      totalChunks,
      start,
      end,
      isLast: chunkIndex === totalChunks - 1
    });
    
    // Yield to main thread
    await new Promise(resolve => setTimeout(resolve, 0));
  }
}

/**
 * Process a large text file line by line
 * @param {string} content - The file content
 * @param {Function} lineProcessor - Function to process each line
 * @param {Object} options - Processing options
 * @param {number} options.chunkSize - Lines per chunk (default: 1000)
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<Array>} Processed results
 */
export async function processLinesInChunks(content, lineProcessor, options = {}) {
  const { chunkSize = 1000, onProgress } = options;
  const lines = content.split('\n');
  const results = [];
  const totalChunks = Math.ceil(lines.length / chunkSize);
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * chunkSize;
    const end = Math.min(start + chunkSize, lines.length);
    const chunkLines = lines.slice(start, end);
    
    // Process lines in this chunk
    const chunkResults = chunkLines.map(line => lineProcessor(line, start + chunkLines.indexOf(line)));
    results.push(...chunkResults);
    
    // Yield to main thread
    await new Promise(resolve => setTimeout(resolve, 0));
    
    // Progress callback
    if (onProgress) {
      onProgress({
        chunkIndex,
        totalChunks,
        processed: end,
        total: lines.length,
        percentage: Math.round((end / lines.length) * 100)
      });
    }
  }
  
  return results;
}

/**
 * Batch process items with delay between batches
 * @param {Array} items - Items to process
 * @param {Function} processor - Processing function
 * @param {Object} options - Processing options
 * @param {number} options.batchSize - Items per batch (default: 10)
 * @param {number} options.delay - Delay between batches in ms (default: 10)
 * @param {Function} options.onProgress - Progress callback
 * @returns {Promise<Array>} Processed results
 */
export async function processWithDelay(items, processor, options = {}) {
  const { batchSize = 10, delay = 10, onProgress } = options;
  const results = [];
  const totalBatches = Math.ceil(items.length / batchSize);
  
  for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
    const start = batchIndex * batchSize;
    const end = Math.min(start + batchSize, items.length);
    const batch = items.slice(start, end);
    
    // Process batch
    const batchResults = await Promise.all(batch.map(item => processor(item)));
    results.push(...batchResults);
    
    // Delay before next batch
    if (batchIndex < totalBatches - 1) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    // Progress callback
    if (onProgress) {
      onProgress({
        batchIndex,
        totalBatches,
        processed: end,
        total: items.length,
        percentage: Math.round((end / items.length) * 100)
      });
    }
  }
  
  return results;
}

/**
 * Create a cancellable async task
 * @param {Function} task - The async task to execute
 * @returns {Object} Object with run and cancel methods
 */
export function createCancellableTask(task) {
  let cancelled = false;
  let controller = new AbortController();
  
  return {
    run: async (...args) => {
      cancelled = false;
      controller = new AbortController();
      
      try {
        const result = await task(...args, { signal: controller.signal });
        if (cancelled) {
          throw new Error('Task was cancelled');
        }
        return result;
      } catch (error) {
        if (error.name === 'AbortError' || cancelled) {
          throw new Error('Task was cancelled');
        }
        throw error;
      }
    },
    cancel: () => {
      cancelled = true;
      controller.abort();
    },
    isCancelled: () => cancelled
  };
}

/**
 * Debounce function for performance
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function for performance
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in ms
 * @returns {Function} Throttled function
 */
export function throttle(func, limit = 300) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

export default {
  processInChunks,
  readFileInChunks,
  processLinesInChunks,
  processWithDelay,
  createCancellableTask,
  debounce,
  throttle
};

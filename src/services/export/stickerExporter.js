/**
 * Sticker Exporter - Handles exporting stickers in JSON format
 * Matches the exact format from WhatsApp sticker packs
 */
import { downloadFile } from './fileExporter.js';

const MAX_STICKERS = 15;
const MIN_STICKERS = 3;
const MAX_JSON_SIZE_KB = 50;
const MAX_TRAY_SIZE_KB = 30;

/**
 * Generate default 32x32 gray tray image as base64
 * @returns {string} Base64 string of gray 32x32 image
 */
function generateDefaultTrayImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  
  // Fill with gray color
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 32, 32);
  
  return canvas.toDataURL('image/png').split(',')[1];
}

/**
 * Generate identifier in format AAAADDMM-HHMMSS
 * @returns {string} Formatted identifier
 */
function generateIdentifier() {
  const now = new Date();
  
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}-${hours}${minutes}${seconds}`;
}

/**
 * Compress image to fit within size limit
 * @param {Blob} blob - Image blob to compress
 * @param {number} maxSizeKB - Maximum size in KB
 * @returns {Promise<string>} Compressed base64 string
 */
async function compressImage(blob, maxSizeKB) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Start with original dimensions
      let width = img.width;
      let height = img.height;
      let quality = 0.9;
      
      const tryCompress = () => {
        canvas.width = width;
        canvas.height = height;
        
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (compressedBlob) => {
            if (!compressedBlob) {
              reject(new Error('Failed to compress image'));
              return;
            }
            
            const reader = new FileReader();
            reader.onload = () => {
              const base64 = reader.result.split(',')[1];
              const sizeKB = base64.length / 1024;
              
              if (sizeKB <= maxSizeKB || quality <= 0.1) {
                resolve(base64);
              } else {
                // Reduce quality or dimensions
                if (quality > 0.5) {
                  quality -= 0.1;
                } else {
                  // Reduce dimensions by 10%
                  width = Math.floor(width * 0.9);
                  height = Math.floor(height * 0.9);
                }
                tryCompress();
              }
            };
            reader.onerror = reject;
            reader.readAsDataURL(compressedBlob);
          },
          'image/webp',
          quality
        );
      };
      
      tryCompress();
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image for compression'));
    };
    
    img.src = url;
  });
}

/**
 * Convert a blob to base64 string
 * @param {Blob} blob - The blob to convert
 * @returns {Promise<string>} Base64 string
 */
async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetch image from URL and convert to base64
 * @param {string} url - The URL of the image
 * @returns {Promise<string>} Base64 string
 */
async function fetchImageToBase64(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return await blobToBase64(blob);
  } catch (error) {
    console.error('Failed to fetch image:', error);
    throw new Error('Failed to fetch image data');
  }
}

/**
 * Validate sticker selection
 * @param {Array} stickers - Selected stickers
 * @returns {Object} Validation result
 */
export function validateStickerSelection(stickers) {
  if (stickers.length === 0) {
    return { valid: false, error: 'No stickers selected' };
  }
  
  if (stickers.length < MIN_STICKERS) {
    return { valid: false, error: `Minimum ${MIN_STICKERS} stickers required` };
  }
  
  if (stickers.length > MAX_STICKERS) {
    return { valid: false, error: `Maximum ${MAX_STICKERS} stickers allowed` };
  }
  
  // Check if mixing static and animated
  const hasStatic = stickers.some(s => s.type === 'sticker' && !s.isAnimated);
  const hasAnimated = stickers.some(s => s.type === 'sticker' && s.isAnimated);
  
  if (hasStatic && hasAnimated) {
    return { valid: false, error: 'Cannot mix static and animated stickers' };
  }
  
  return { valid: true, isAnimated: hasAnimated };
}

/**
 * Export static stickers as JSON
 * @param {Array} stickers - Array of sticker objects with blob and metadata
 * @param {Object} packInfo - Pack information (name, publisher, etc.)
 * @returns {Promise<void>}
 */
export async function exportStaticStickers(stickers, packInfo) {
  const stickerData = [];
  
  // First pass: convert to base64 without compression
  for (let i = 0; i < stickers.length; i++) {
    const sticker = stickers[i];
    let base64Image;
    
    if (sticker.blob) {
      base64Image = await blobToBase64(sticker.blob);
    } else if (sticker.url) {
      try {
        base64Image = await fetchImageToBase64(sticker.url);
      } catch (error) {
        console.error('Failed to fetch sticker image:', error);
        if (sticker.url.startsWith('data:')) {
          base64Image = sticker.url.split(',')[1];
        } else {
          base64Image = '';
        }
      }
    } else if (sticker.image_data) {
      base64Image = sticker.image_data;
    } else {
      base64Image = '';
    }

    const emojis = Array.isArray(sticker.emojis)
      ? sticker.emojis
      : sticker.emoji
        ? [sticker.emoji]
        : [];
    
    stickerData.push({
      image_data: base64Image,
      emojis,
      originalBlob: sticker.blob // Keep original blob for compression
    });
  }
  
  // Use default 32x32 gray tray image
  const trayImage = generateDefaultTrayImage();
  
  // Build JSON and check size
  const buildAndCheckJSON = (data, tray) => {
    const identifier = packInfo.identifier || generateIdentifier();
    
    const exportData = {
      name: packInfo.name || 'Custom Sticker Pack',
      identifier,
      android_play_store_link: packInfo.android_play_store_link || 'https://play.google.com/store/apps/details?id=com.wstick.hk',
      ios_app_store_link: packInfo.ios_app_store_link || 'https://itunes.apple.com/app/wstick/id1442273161?mt=8',
      publisher: packInfo.publisher || 'WhatsApp Viewer',
      tray_image: tray,
      animated_sticker_pack: false,
      stickers: data.map(s => ({ image_data: s.image_data, emojis: s.emojis }))
    };
    
    return JSON.stringify(exportData, null, 2);
  };
  
  let jsonString = buildAndCheckJSON(stickerData, trayImage);
  let jsonSizeKB = jsonString.length / 1024;
  
  // Compress sticker images if JSON exceeds 50KB
  if (jsonSizeKB > MAX_JSON_SIZE_KB) {
    const maxStickerSizeKB = (MAX_JSON_SIZE_KB * 0.8) / stickers.length; // Each sticker should be ~80% of total limit
    
    for (let i = 0; i < stickerData.length; i++) {
      if (stickerData[i].originalBlob) {
        try {
          const compressedBase64 = await compressImage(stickerData[i].originalBlob, maxStickerSizeKB);
          stickerData[i].image_data = compressedBase64;
        } catch (error) {
          console.error('Failed to compress sticker:', error);
        }
      }
    }
    
    jsonString = buildAndCheckJSON(stickerData, trayImage);
    jsonSizeKB = jsonString.length / 1024;
  }
  
  const blob = new Blob([jsonString], { type: 'application/json' });
  const filename = `${packInfo.name || 'stickers'}_static.json`;
  
  downloadFile(blob, filename);
}

/**
 * Export animated stickers as JSON
 * @param {Array} stickers - Array of sticker objects with blob and metadata
 * @param {Object} packInfo - Pack information (name, publisher, etc.)
 * @returns {Promise<void>}
 */
export async function exportAnimatedStickers(stickers, packInfo) {
  const stickerData = [];
  
  // First pass: convert to base64 without compression
  for (let i = 0; i < stickers.length; i++) {
    const sticker = stickers[i];
    let base64Image;
    
    if (sticker.blob) {
      base64Image = await blobToBase64(sticker.blob);
    } else if (sticker.url) {
      try {
        base64Image = await fetchImageToBase64(sticker.url);
      } catch (error) {
        console.error('Failed to fetch sticker image:', error);
        if (sticker.url.startsWith('data:')) {
          base64Image = sticker.url.split(',')[1];
        } else {
          base64Image = '';
        }
      }
    } else if (sticker.image_data) {
      base64Image = sticker.image_data;
    } else {
      base64Image = '';
    }

    const emojis = Array.isArray(sticker.emojis)
      ? sticker.emojis
      : sticker.emoji
        ? [sticker.emoji]
        : [];
    
    stickerData.push({
      image_data: base64Image,
      emojis,
      originalBlob: sticker.blob // Keep original blob for compression
    });
  }
  
  // Use default 32x32 gray tray image
  const trayImage = generateDefaultTrayImage();
  
  // Build JSON and check size
  const buildAndCheckJSON = (data, tray) => {
    const identifier = packInfo.identifier || generateIdentifier();
    
    const exportData = {
      identifier,
      animated_sticker_pack: true,
      android_play_store_link: packInfo.android_play_store_link || 'https://play.google.com/store/apps/details?id=com.wstick.hk',
      name: packInfo.name || 'Custom Animated Sticker Pack',
      publisher: packInfo.publisher || 'WhatsApp Viewer',
      tray_image: tray,
      ios_app_store_link: packInfo.ios_app_store_link || 'https://itunes.apple.com/app/wstick/id1442273161?mt=8',
      stickers: data.map(s => ({ image_data: s.image_data, emojis: s.emojis }))
    };
    
    return JSON.stringify(exportData, null, 2);
  };
  
  let jsonString = buildAndCheckJSON(stickerData, trayImage);
  let jsonSizeKB = jsonString.length / 1024;
  
  // Compress sticker images if JSON exceeds 50KB
  if (jsonSizeKB > MAX_JSON_SIZE_KB) {
    const maxStickerSizeKB = (MAX_JSON_SIZE_KB * 0.8) / stickers.length; // Each sticker should be ~80% of total limit
    
    for (let i = 0; i < stickerData.length; i++) {
      if (stickerData[i].originalBlob) {
        try {
          const compressedBase64 = await compressImage(stickerData[i].originalBlob, maxStickerSizeKB);
          stickerData[i].image_data = compressedBase64;
        } catch (error) {
          console.error('Failed to compress sticker:', error);
        }
      }
    }
    
    jsonString = buildAndCheckJSON(stickerData, trayImage);
    jsonSizeKB = jsonString.length / 1024;
  }
  
  const blob = new Blob([jsonString], { type: 'application/json' });
  const filename = `${packInfo.name || 'stickers'}_animated.json`;
  
  downloadFile(blob, filename);
}

/**
 * Export stickers (routes to static or animated based on type)
 * @param {Array} stickers - Array of sticker objects
 * @param {Object} packInfo - Pack information
 * @returns {Promise<void>}
 */
export async function exportStickers(stickers, packInfo) {
  const validation = validateStickerSelection(stickers);
  
  if (!validation.valid) {
    throw new Error(validation.error);
  }
  
  if (validation.isAnimated) {
    await exportAnimatedStickers(stickers, packInfo);
  } else {
    await exportStaticStickers(stickers, packInfo);
  }
}

export { MAX_STICKERS };

export default {
  validateStickerSelection,
  exportStaticStickers,
  exportAnimatedStickers,
  exportStickers,
  MAX_STICKERS
};

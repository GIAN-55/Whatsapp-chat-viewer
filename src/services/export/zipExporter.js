/**
 * ZIP Exporter - Handles bundling multiple files into ZIP archives
 */
import JSZip from 'jszip';
import { downloadFile } from './fileExporter.js';

// Export thresholds as specified in requirements
const THRESHOLDS = {
  images: 10,
  videos: 1,
  audios: 1,
  documents: 1,
  gifs: 10
};

/**
 * Check if ZIP export should be used based on file type and count
 * @param {string} fileType - The file type (images, videos, audios, documents)
 * @param {number} count - The number of files
 * @returns {boolean} Whether to use ZIP export
 */
export function shouldUseZipExport(fileType, count) {
  const threshold = THRESHOLDS[fileType];
  if (threshold === undefined) return false;
  return count > threshold;
}

/**
 * Create a ZIP file from multiple files
 * @param {Array} files - Array of { blob, filename } objects
 * @param {string} zipName - The name of the ZIP file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Blob>} The ZIP blob
 */
export async function createZip(files, zipName, onProgress) {
  const zip = new JSZip();
  
  for (let i = 0; i < files.length; i++) {
    const { blob, filename } = files[i];
    zip.file(filename, blob);
    
    if (onProgress) {
      onProgress({
        current: i + 1,
        total: files.length,
        percentage: Math.round(((i + 1) / files.length) * 100)
      });
    }
  }
  
  const zipBlob = await zip.generateAsync({ 
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
  
  return zipBlob;
}

/**
 * Export files as ZIP
 * @param {Array} files - Array of { blob, filename } objects
 * @param {string} zipName - The name of the ZIP file
 * @param {Function} onProgress - Progress callback
 */
export async function exportAsZip(files, zipName, onProgress) {
  const zipBlob = await createZip(files, zipName, onProgress);
  downloadFile(zipBlob, zipName);
}

/**
 * Export images with automatic ZIP if >10
 * @param {Array} images - Array of image files
 * @param {string} baseName - Base name for the export
 * @param {Function} onProgress - Progress callback
 */
export async function exportImages(images, baseName, onProgress) {
  if (shouldUseZipExport('images', images.length)) {
    const zipName = `${baseName}_images.zip`;
    await exportAsZip(images, zipName, onProgress);
  } else {
    // Download individually
    for (let i = 0; i < images.length; i++) {
      const { blob, filename } = images[i];
      downloadFile(blob, filename);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: images.length,
          percentage: Math.round(((i + 1) / images.length) * 100)
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

/**
 * Export videos with automatic ZIP if >1
 * @param {Array} videos - Array of video files
 * @param {string} baseName - Base name for the export
 * @param {Function} onProgress - Progress callback
 */
export async function exportVideos(videos, baseName, onProgress) {
  if (shouldUseZipExport('videos', videos.length)) {
    const zipName = `${baseName}_videos.zip`;
    await exportAsZip(videos, zipName, onProgress);
  } else {
    for (let i = 0; i < videos.length; i++) {
      const { blob, filename } = videos[i];
      downloadFile(blob, filename);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: videos.length,
          percentage: Math.round(((i + 1) / videos.length) * 100)
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

/**
 * Export audios with automatic ZIP if >5
 * @param {Array} audios - Array of audio files
 * @param {string} baseName - Base name for the export
 * @param {Function} onProgress - Progress callback
 */
export async function exportAudios(audios, baseName, onProgress) {
  if (shouldUseZipExport('audios', audios.length)) {
    const zipName = `${baseName}_audios.zip`;
    await exportAsZip(audios, zipName, onProgress);
  } else {
    for (let i = 0; i < audios.length; i++) {
      const { blob, filename } = audios[i];
      downloadFile(blob, filename);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: audios.length,
          percentage: Math.round(((i + 1) / audios.length) * 100)
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

/**
 * Export documents with automatic ZIP if >1
 * @param {Array} documents - Array of document files
 * @param {string} baseName - Base name for the export
 * @param {Function} onProgress - Progress callback
 */
export async function exportDocuments(documents, baseName, onProgress) {
  if (shouldUseZipExport('documents', documents.length)) {
    const zipName = `${baseName}_documents.zip`;
    await exportAsZip(documents, zipName, onProgress);
  } else {
    for (let i = 0; i < documents.length; i++) {
      const { blob, filename } = documents[i];
      downloadFile(blob, filename);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: documents.length,
          percentage: Math.round(((i + 1) / documents.length) * 100)
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

/**
 * Export GIFs with automatic ZIP if >10
 * @param {Array} gifs - Array of GIF files
 * @param {string} baseName - Base name for the export
 * @param {Function} onProgress - Progress callback
 */
export async function exportGifs(gifs, baseName, onProgress) {
  if (shouldUseZipExport('gifs', gifs.length)) {
    const zipName = `${baseName}_gifs.zip`;
    await exportAsZip(gifs, zipName, onProgress);
  } else {
    for (let i = 0; i < gifs.length; i++) {
      const { blob, filename } = gifs[i];
      downloadFile(blob, filename);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: gifs.length,
          percentage: Math.round(((i + 1) / gifs.length) * 100)
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

export { THRESHOLDS };

export default {
  shouldUseZipExport,
  createZip,
  exportAsZip,
  exportImages,
  exportVideos,
  exportAudios,
  exportDocuments,
  exportGifs,
  THRESHOLDS
};

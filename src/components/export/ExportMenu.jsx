/**
 * Export Menu Component - Provides export options for files, stickers, and messages
 */
import { useState } from 'react';
import { Download, FileText, Image, Video, Music, FileArchive, Link as LinkIcon, X, Copy } from 'lucide-react';
import { exportImages, exportVideos, exportAudios, exportDocuments, exportGifs, exportAsZip, THRESHOLDS } from '../../services/export/zipExporter';
import { exportStickers, validateStickerSelection, MAX_STICKERS } from '../../services/export/stickerExporter';
import { exportLinksToTxt, copyLinksToClipboard, copyImageToClipboard, exportMessagesToTxt } from '../../services/export/textExporter';
import { StickerPackModal } from './StickerPackModal';
import useFilesStore from '../../store/useFilesStore';
import { cn } from '../../utils/cn';

export function ExportMenu({ 
  isOpen, 
  onClose, 
  selectedItems, 
  fileType, 
  chatName,
  messages,
  onExport,
  fileObjects // Optional: pass file objects directly instead of IDs
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [error, setError] = useState(null);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  
  const { files } = useFilesStore();
  
  // Convert file IDs to file objects, or use provided file objects directly
  const selectedFileObjects = fileObjects || selectedItems.map(id => 
    files.find(f => f.id === id)
  ).filter(Boolean);

  const handleExportImages = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const imageFiles = await Promise.all(
        selectedFileObjects
          .filter(f => f.type === 'image')
          .map(async (f) => {
            let blob = f.blob;
            if (!blob && f.url) {
              try {
                const response = await fetch(f.url);
                blob = await response.blob();
              } catch (err) {
                console.error('Failed to fetch image:', err);
                return null;
              }
            }
            return blob ? { blob, filename: f.name } : null;
          })
      );
      
      const validFiles = imageFiles.filter(f => f !== null);
      
      if (validFiles.length === 0) {
        setError('No valid image files to export');
        return;
      }
      
      const baseName = chatName || 'export';
      await exportImages(validFiles, baseName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const handleExportVideos = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const videoFiles = await Promise.all(
        selectedFileObjects
          .filter(f => f.type === 'video')
          .map(async (f) => {
            let blob = f.blob;
            if (!blob && f.url) {
              try {
                const response = await fetch(f.url);
                blob = await response.blob();
              } catch (err) {
                console.error('Failed to fetch video:', err);
                return null;
              }
            }
            return blob ? { blob, filename: f.name } : null;
          })
      );
      
      const validFiles = videoFiles.filter(f => f !== null);
      
      if (validFiles.length === 0) {
        setError('No valid video files to export');
        return;
      }
      
      const baseName = chatName || 'export';
      await exportVideos(validFiles, baseName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const handleExportAudios = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const audioFiles = selectedFileObjects
        .filter(f => f.type === 'audio')
        .map(f => ({
          blob: f.blob,
          filename: f.name
        }))
        .filter(f => f.blob);
      
      const baseName = chatName || 'export';
      await exportAudios(audioFiles, baseName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const handleExportDocuments = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const documentFiles = selectedFileObjects
        .filter(f => f.type === 'document')
        .map(f => ({
          blob: f.blob,
          filename: f.name
        }))
        .filter(f => f.blob);
      
      const baseName = chatName || 'export';
      await exportDocuments(documentFiles, baseName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const handleExportStickers = async () => {
    if (selectedFileObjects.length === 0) return;
    
    const validation = validateStickerSelection(selectedFileObjects);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    
    setShowStickerModal(true);
  };
  
  const handleStickerPackSubmit = async (packInfo) => {
    setIsExporting(true);
    setError(null);
    
    try {
      const stickers = selectedFileObjects
        .filter(f => f.type === 'sticker')
        .map(f => ({
          blob: f.blob,
          url: f.url,
          type: f.type,
          isAnimated: f.isAnimated || false,
          emoji: f.emoji || ''
        }));
      
      await exportStickers(stickers, packInfo);
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportLinks = async () => {
    if (selectedFileObjects.length === 0) return;
    
    const links = selectedFileObjects
      .filter(f => f.type === 'link')
      .map(f => f.url);
    
    if (links.length === 0) {
      setError('No links to export');
      return;
    }
    
    setIsExporting(true);
    setError(null);
    
    try {
      const filename = `${chatName || 'export'}_links.txt`;
      exportLinksToTxt(links, filename);
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
    }
  };
  
  const handleCopyLinks = async () => {
    if (selectedFileObjects.length === 0) return;
    
    const links = selectedFileObjects
      .filter(f => f.type === 'link')
      .map(f => f.url);
    
    if (links.length === 0) {
      setError('No links to copy');
      return;
    }
    
    try {
      await copyLinksToClipboard(links);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };
  
  const handleCopyImage = async () => {
    if (selectedFileObjects.length === 0) return;
    
    // Only allow copying single images/gifs/stickers
    if (selectedFileObjects.length !== 1) {
      setError('Can only copy one image at a time');
      return;
    }
    
    const file = selectedFileObjects[0];
    let blobToCopy = file.blob;
    
    // If no blob but has URL, fetch it
    if (!blobToCopy && file.url) {
      try {
        const response = await fetch(file.url);
        blobToCopy = await response.blob();
      } catch (err) {
        setError('Failed to load image data');
        return;
      }
    }
    
    if (!blobToCopy) {
      setError('No image data available to copy');
      return;
    }
    
    try {
      await copyImageToClipboard(blobToCopy);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleExportGifs = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const gifFiles = await Promise.all(
        selectedFileObjects
          .filter(f => f.type === 'sticker' && f.isAnimated)
          .map(async (f) => {
            let blob = f.blob;
            if (!blob && f.url) {
              try {
                const response = await fetch(f.url);
                blob = await response.blob();
              } catch (err) {
                console.error('Failed to fetch gif:', err);
                return null;
              }
            }
            return blob ? { blob, filename: f.name } : null;
          })
      );
      
      const validFiles = gifFiles.filter(f => f !== null);
      
      if (validFiles.length === 0) {
        setError('No valid gif files to export');
        return;
      }
      
      const baseName = chatName || 'export';
      await exportGifs(validFiles, baseName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };
  
  const handleExportAllAsZip = async () => {
    if (selectedFileObjects.length === 0) return;
    
    setIsExporting(true);
    setError(null);
    
    try {
      const allFiles = selectedFileObjects
        .filter(f => f.blob)
        .map(f => ({
          blob: f.blob,
          filename: f.name
        }));
      
      const zipName = `${chatName || 'export'}_all.zip`;
      await exportAsZip(allFiles, zipName, (progress) => {
        setExportProgress(progress.percentage);
      });
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };
  
  const handleExportMessages = async () => {
    if (!messages || messages.length === 0) return;
    
    // Limit to 30 messages max
    const messagesToExport = messages.slice(0, 30);
    
    if (messages.length > 30) {
      setError('Only 30 messages can be exported at a time');
      return;
    }
    
    setIsExporting(true);
    setError(null);
    
    try {
      const filename = `${chatName || 'export'}_messages.txt`;
      exportMessagesToTxt(messagesToExport, filename);
      
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const getExportOptions = () => {
    const options = [];
    
    // Export all as ZIP (only for 'all' file type)
    if (fileType === 'all' || !fileType) {
      options.push({
        icon: FileArchive,
        label: 'Export All as ZIP',
        action: handleExportAllAsZip,
        description: `${selectedFileObjects.length} files`,
        disabled: selectedFileObjects.length === 0
      });
    }
    
    // File-based exports
    if (fileType === 'image' || selectedFileObjects.some(f => f.type === 'image')) {
      const count = selectedFileObjects.filter(f => f.type === 'image').length;
      
      // Add copy option for single image
      if (count === 1) {
        options.push({
          icon: Copy,
          label: 'Copy Image',
          action: handleCopyImage,
          description: copySuccess ? 'Copied!' : 'Copy to clipboard',
          disabled: false
        });
      }
      
      options.push({
        icon: Image,
        label: 'Export Images',
        action: handleExportImages,
        description: count > THRESHOLDS.images ? `ZIP (${count} files)` : `${count} files`,
        disabled: count === 0
      });
    }
    
    if (fileType === 'video' || selectedFileObjects.some(f => f.type === 'video')) {
      const count = selectedFileObjects.filter(f => f.type === 'video').length;
      options.push({
        icon: Video,
        label: 'Export Videos',
        action: handleExportVideos,
        description: count > THRESHOLDS.videos ? `ZIP (${count} files)` : `${count} files`,
        disabled: count === 0
      });
    }
    
    if (fileType === 'audio' || selectedFileObjects.some(f => f.type === 'audio')) {
      const count = selectedFileObjects.filter(f => f.type === 'audio').length;
      options.push({
        icon: Music,
        label: 'Export Audio',
        action: handleExportAudios,
        description: count > THRESHOLDS.audios ? `ZIP (${count} files)` : `${count} files`,
        disabled: count === 0
      });
    }
    
    if (fileType === 'document' || selectedFileObjects.some(f => f.type === 'document')) {
      const count = selectedFileObjects.filter(f => f.type === 'document').length;
      options.push({
        icon: FileText,
        label: 'Export Documents',
        action: handleExportDocuments,
        description: count > THRESHOLDS.documents ? `ZIP (${count} files)` : `${count} files`,
        disabled: count === 0
      });
    }
    
    if (fileType === 'gif' || selectedFileObjects.some(f => f.type === 'sticker' && f.isAnimated)) {
      const count = selectedFileObjects.filter(f => f.type === 'sticker' && f.isAnimated).length;
      
      // Add copy option for single GIF
      if (count === 1) {
        options.push({
          icon: Copy,
          label: 'Copy GIF',
          action: handleCopyImage,
          description: copySuccess ? 'Copied!' : 'Copy to clipboard',
          disabled: false
        });
      }
      
      options.push({
        icon: Image,
        label: 'Export GIFs',
        action: handleExportGifs,
        description: count > THRESHOLDS.gifs ? `ZIP (${count} files)` : `${count} files`,
        disabled: count === 0
      });
    }
    
    // Link exports
    if (fileType === 'link' || selectedFileObjects.some(f => f.type === 'link')) {
      const count = selectedFileObjects.filter(f => f.type === 'link').length;
      options.push({
        icon: Copy,
        label: 'Copy Links',
        action: handleCopyLinks,
        description: copySuccess ? 'Copied!' : `${count} links`,
        disabled: count === 0
      });
      
      options.push({
        icon: LinkIcon,
        label: 'Export Links (TXT)',
        action: handleExportLinks,
        description: `${count} links`,
        disabled: count === 0
      });
    }
    
    // Sticker export - only show if file type is specifically 'sticker' or if all selected files are stickers
    const hasOnlyStickers = selectedFileObjects.length > 0 && selectedFileObjects.every(f => f.type === 'sticker');
    const hasStickers = selectedFileObjects.some(f => f.type === 'sticker');
    const hasOtherTypes = selectedFileObjects.some(f => f.type !== 'sticker');
    
    if ((fileType === 'sticker' || hasOnlyStickers) && hasStickers) {
      const count = selectedFileObjects.filter(f => f.type === 'sticker').length;
      
      // Add copy option for single sticker
      if (count === 1) {
        options.push({
          icon: Copy,
          label: 'Copy Sticker',
          action: handleCopyImage,
          description: copySuccess ? 'Copied!' : 'Copy to clipboard',
          disabled: false
        });
      }
      
      options.push({
        icon: FileArchive,
        label: 'Export Stickers (JSON)',
        action: handleExportStickers,
        description: `Max ${MAX_STICKERS}`,
        disabled: count === 0 || count > MAX_STICKERS
      });
    }
    
    // Message exports (only for conversation view)
    if (messages && messages.length > 0) {
      options.push({
        icon: FileText,
        label: 'Export Messages (TXT)',
        action: handleExportMessages,
        description: messages.length > 30 ? `Max 30 (selected: ${messages.length})` : `${messages.length} messages`,
        disabled: messages.length === 0 || messages.length > 30
      });
    }
    
    return options;
  };

  if (!isOpen) return null;

  const exportOptions = getExportOptions();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={isExporting ? undefined : onClose}
      />
      
      {/* Menu Content */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-sm w-full mx-4 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Export Options
          </h2>
          {!isExporting && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          )}
        </div>
        
        {/* Body */}
        <div className="p-4">
          {isExporting ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Exporting... {exportProgress}%
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {exportOptions.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                  No export options available
                </p>
              ) : (
                exportOptions.map((option, index) => (
                  <button
                    key={index}
                    onClick={option.action}
                    disabled={option.disabled || isExporting}
                    className={cn(
                      "w-full flex items-center space-x-3 p-3 rounded-lg transition-colors",
                      "hover:bg-gray-100 dark:hover:bg-gray-700",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    <div className="text-gray-500 dark:text-gray-400">
                      <option.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {option.label}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {option.description}
                      </p>
                    </div>
                    <Download className="w-4 h-4 text-gray-400" />
                  </button>
                ))
              )}
            </div>
          )}
          
          {/* Error Display */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Sticker Pack Modal */}
      <StickerPackModal
        isOpen={showStickerModal}
        onClose={() => setShowStickerModal(false)}
        onSubmit={handleStickerPackSubmit}
        isAnimated={selectedFileObjects.some(f => f.type === 'sticker' && f.isAnimated)}
      />
    </div>
  );
}

export default ExportMenu;

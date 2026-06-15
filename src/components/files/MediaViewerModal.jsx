/**
 * MediaViewerModal Component - Fullscreen modal for viewing media with navigation
 */
import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { cn } from '../../utils/cn';

export function MediaViewerModal({ isOpen, onClose, files, initialIndex = 0, className }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  const currentFile = files && files.length > 0 ? files[currentIndex] : null;
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < files.length - 1;

  const handlePrevious = () => {
    if (canGoPrevious) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft' && canGoPrevious) {
      handlePrevious();
    } else if (e.key === 'ArrowRight' && canGoNext) {
      handleNext();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, canGoPrevious, canGoNext]);

  if (!isOpen || !files || files.length === 0) return null;

  const renderMedia = () => {
    if (!currentFile) return null;

    switch (currentFile.type) {
      case 'image':
      case 'gif':
      case 'sticker':
        return (
          <img
            src={currentFile.url}
            alt={currentFile.name}
            className="max-w-full max-h-full object-contain"
          />
        );
      case 'video':
        return (
          <video
            src={currentFile.url}
            controls
            className="max-w-full max-h-full object-contain"
          />
        );
      case 'audio':
        return (
          <div className="flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
            </div>
            <audio src={currentFile.url} controls className="w-96" />
            <p className="mt-4 text-gray-900 dark:text-white font-medium">{currentFile.name}</p>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
            </div>
            <p className="text-gray-900 dark:text-white font-medium">{currentFile.name}</p>
          </div>
        );
    }
  };

  return (
    <div className={cn('fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center', className)}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Previous button */}
      {canGoPrevious && (
        <button
          onClick={handlePrevious}
          className="absolute left-4 text-white hover:text-gray-300 transition-colors z-10"
        >
          <ChevronLeft className="w-12 h-12" />
        </button>
      )}

      {/* Media content */}
      <div className="flex-1 flex items-center justify-center p-8">
        {renderMedia()}
      </div>

      {/* Next button */}
      {canGoNext && (
        <button
          onClick={handleNext}
          className="absolute right-4 text-white hover:text-gray-300 transition-colors z-10"
        >
          <ChevronRight className="w-12 h-12" />
        </button>
      )}

      {/* Counter */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
        {currentIndex + 1} / {files.length}
      </div>

      {/* Download button */}
      {currentFile?.url && (
        <a
          href={currentFile.url}
          download={currentFile.name}
          className="absolute bottom-4 right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors z-10"
        >
          <Download className="w-6 h-6" />
        </a>
      )}
    </div>
  );
}

export default MediaViewerModal;

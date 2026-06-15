/**
 * StickerPackModal Component - Modal for collecting sticker pack information
 */
import { useState } from 'react';
import { X, Save } from 'lucide-react';
import { cn } from '../../utils/cn';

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

export function StickerPackModal({ isOpen, onClose, onSubmit, isAnimated }) {
  const [packName, setPackName] = useState('');
  const [publisher, setPublisher] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!packName.trim()) {
      setError('Pack name is required');
      return;
    }
    
    if (!publisher.trim()) {
      setError('Publisher name is required');
      return;
    }
    
    const packInfo = {
      name: packName.trim(),
      publisher: publisher.trim(),
      identifier: generateIdentifier(),
      android_play_store_link: 'https://play.google.com/store/apps/details?id=com.wstick.hk',
      ios_app_store_link: 'https://itunes.apple.com/app/wstick/id1442273161?mt=8'
    };
    
    onSubmit(packInfo);
    onClose();
    setPackName('');
    setPublisher('');
    setError('');
  };

  const handleClose = () => {
    onClose();
    setPackName('');
    setPublisher('');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isAnimated ? 'Animated Sticker Pack' : 'Static Sticker Pack'}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        
        {/* Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label htmlFor="packName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Pack Name *
            </label>
            <input
              id="packName"
              type="text"
              value={packName}
              onChange={(e) => setPackName(e.target.value)}
              placeholder="My Sticker Pack"
              className={cn(
                "w-full px-3 py-2 border rounded-lg",
                "bg-white dark:bg-gray-700",
                "text-gray-900 dark:text-white",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "placeholder-gray-400 dark:placeholder-gray-500"
              )}
              maxLength={50}
            />
          </div>
          
          <div>
            <label htmlFor="publisher" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Author/Publisher *
            </label>
            <input
              id="publisher"
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Your Name"
              className={cn(
                "w-full px-3 py-2 border rounded-lg",
                "bg-white dark:bg-gray-700",
                "text-gray-900 dark:text-white",
                "border-gray-300 dark:border-gray-600",
                "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                "placeholder-gray-400 dark:placeholder-gray-500"
              )}
              maxLength={50}
            />
          </div>
          
          {/* Error Display */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}
          
          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={cn(
                "flex items-center space-x-2 px-4 py-2 text-sm font-medium",
                "bg-whatsapp-green hover:bg-green-600",
                "text-white rounded-lg transition-colors"
              )}
            >
              <Save className="w-4 h-4" />
              <span>Create Pack</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StickerPackModal;

/**
 * ChatMenu Component - Dropdown menu for chat options
 */
import { useState, useRef, useEffect } from 'react';
import { Calendar, FileText, ArrowUp, ArrowDown, CheckSquare, Search, RotateCcw, MoreVertical, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export function ChatMenu({ onSearchByDate, onViewAttachments, onGoToStart, onGoToEnd, onSelectMessages, onSearchMessages, onInvertMessages, className, isLoading = false, loadingAction = null }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOptionClick = (action) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)} ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader2 className="w-5 h-5 text-gray-600 dark:text-gray-300 animate-spin" />
        ) : (
          <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="py-1">
            <button
              onClick={() => handleOptionClick(onSelectMessages)}
              disabled={loadingAction === 'selectMessages'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'selectMessages' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <CheckSquare className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Select messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onSearchMessages)}
              disabled={loadingAction === 'searchMessages'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'searchMessages' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <Search className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Search messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onSearchByDate)}
              disabled={loadingAction === 'searchByDate'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'searchByDate' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Search by date</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onViewAttachments)}
              disabled={loadingAction === 'viewAttachments'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'viewAttachments' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">View attachments</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onInvertMessages)}
              disabled={loadingAction === 'invertMessages'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'invertMessages' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Invert messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onGoToStart)}
              disabled={loadingAction === 'goToStart'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'goToStart' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <ArrowUp className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Go to start</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onGoToEnd)}
              disabled={loadingAction === 'goToEnd'}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingAction === 'goToEnd' ? (
                <Loader2 className="w-4 h-4 text-gray-600 dark:text-gray-300 animate-spin" />
              ) : (
                <ArrowDown className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              )}
              <span className="text-sm text-gray-900 dark:text-white">Go to end</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatMenu;

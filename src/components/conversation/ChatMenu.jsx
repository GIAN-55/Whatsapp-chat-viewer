/**
 * ChatMenu Component - Dropdown menu for chat options
 */
import { useState, useRef, useEffect } from 'react';
import { Calendar, FileText, ArrowUp, ArrowDown, CheckSquare, Search, RotateCcw } from 'lucide-react';
import { cn } from '../../utils/cn';

export function ChatMenu({ onSearchByDate, onViewAttachments, onGoToStart, onGoToEnd, onSelectMessages, onSearchMessages, onInvertMessages, className }) {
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
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600 dark:text-gray-300">
          <circle cx="12" cy="12" r="1"></circle>
          <circle cx="12" cy="5" r="1"></circle>
          <circle cx="12" cy="19" r="1"></circle>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          <div className="py-1">
            <button
              onClick={() => handleOptionClick(onSelectMessages)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <CheckSquare className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Select messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onSearchMessages)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Search className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Search messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onSearchByDate)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Search by date</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onViewAttachments)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <FileText className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">View attachments</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onInvertMessages)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Invert messages</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onGoToStart)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ArrowUp className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Go to start</span>
            </button>
            
            <button
              onClick={() => handleOptionClick(onGoToEnd)}
              className="w-full px-4 py-3 text-left flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ArrowDown className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-sm text-gray-900 dark:text-white">Go to end</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatMenu;

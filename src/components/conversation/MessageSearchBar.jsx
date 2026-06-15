/**
 * MessageSearchBar Component - Search input within conversation
 */
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react';
import Input from '../shared/Input';
import Button from '../shared/Button';
import { cn } from '../../utils/cn';

export function MessageSearchBar({ 
  value, 
  onChange, 
  resultCount, 
  currentIndex, 
  onNavigate, 
  onClose,
  onClear,
  className 
}) {
  return (
    <div className={cn('bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4', className)}>
      <div className="max-w-4xl mx-auto flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search messages..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="pl-10 pr-10"
          />
          {value && (
            <button
              onClick={onClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {resultCount > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">
              {currentIndex + 1} / {resultCount}
            </span>
            <Button variant="ghost" size="icon" onClick={() => onNavigate('previous')}>
              <ChevronUp className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onNavigate('next')}>
              <ChevronDown className="w-5 h-5" />
            </Button>
          </div>
        )}
        
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default MessageSearchBar;

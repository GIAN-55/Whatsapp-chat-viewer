/**
 * SelectionToolbar Component - Toolbar for file selection actions
 */
import { Check, X, Download } from 'lucide-react';
import Button from '../shared/Button';
import { cn } from '../../utils/cn';

export function SelectionToolbar({ 
  selectedCount, 
  totalCount,
  onSelectAll,
  onClearSelection,
  onExport,
  className 
}) {
  if (selectedCount === 0) return null;

  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between',
      className
    )}>
      <div className="flex items-center space-x-3">
        <span className="font-medium text-gray-900 dark:text-white">
          {selectedCount} selected
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          of {totalCount}
        </span>
      </div>
      
      <div className="flex items-center space-x-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onSelectAll}
          className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          Select All
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onExport}
          className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onClearSelection}
          className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

export default SelectionToolbar;

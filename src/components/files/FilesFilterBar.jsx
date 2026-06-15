/**
 * FilesFilterBar Component - Filter and sort controls for files
 */
import { Search, Grid, List, ArrowUpDown, Filter, X } from 'lucide-react';
import Input from '../shared/Input';
import Button from '../shared/Button';
import { cn } from '../../utils/cn';

export function FilesFilterBar({ 
  searchQuery, 
  onSearchChange,
  viewMode,
  onViewModeChange,
  sortOrder,
  onSortOrderChange,
  hideViewModeToggle = false,
  onFilterToggle,
  showFilters,
  className 
}) {
  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4',
      className
    )}>
      <div className="max-w-4xl mx-auto flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {/* View Mode Toggle */}
        {!hideViewModeToggle && (
          <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('grid')}
              className={cn(
                'h-8 w-8 rounded-md flex items-center justify-center transition-colors',
                viewMode === 'grid' 
                  ? 'bg-whatsapp-green text-white' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={cn(
                'h-8 w-8 rounded-md flex items-center justify-center transition-colors',
                viewMode === 'list' 
                  ? 'bg-whatsapp-green text-white' 
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        )}
        
        {/* Sort Order */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
          className="flex items-center space-x-2"
        >
          <ArrowUpDown className="w-4 h-4" />
          <span>{sortOrder === 'asc' ? 'Oldest' : 'Newest'}</span>
        </Button>

        {/* Filter Toggle Button */}
        {onFilterToggle && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onFilterToggle}
            className={cn(
              'flex items-center space-x-2 hover:bg-whatsapp-green hover:text-white transition-colors',
              showFilters ? 'bg-whatsapp-green text-white' : ''
            )}
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </Button>
        )}
      </div>
    </div>
  );
}

export default FilesFilterBar;

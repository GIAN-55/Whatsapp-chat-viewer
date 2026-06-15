/**
 * FilesHeader Component - File type tabs for files page
 */
import { FILE_TYPES } from '../../utils/constants';
import { cn } from '../../utils/cn';
import useSettingsStore from '../../store/useSettingsStore';

const fileTypes = [
  { id: FILE_TYPES.ALL, label: 'All' },
  { id: FILE_TYPES.IMAGE, label: 'Images' },
  { id: FILE_TYPES.VIDEO, label: 'Videos' },
  { id: FILE_TYPES.GIF, label: 'Gifs' },
  { id: FILE_TYPES.STICKER, label: 'Stickers' },
  { id: FILE_TYPES.AUDIO, label: 'Audios' },
  { id: FILE_TYPES.DOCUMENT, label: 'Documents' },
  { id: FILE_TYPES.LINK, label: 'Links' }
];

export function FilesHeader({ currentFilter, onFilterChange, className }) {
  const { appThemeColor } = useSettingsStore();
  
  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700',
      className
    )}>
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center space-x-1 overflow-x-auto py-2">
          {fileTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => onFilterChange(type.id)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
                'hover:bg-gray-100 dark:hover:bg-gray-700',
                currentFilter === type.id
                  ? 'text-white'
                  : 'text-gray-600 dark:text-gray-300'
              )}
              style={currentFilter === type.id ? { backgroundColor: appThemeColor } : {}}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FilesHeader;

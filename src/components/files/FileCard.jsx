/**
 * FileCard Component - Individual file card in grid/list view
 */
import { Check, Image as ImageIcon, Video, Music, FileText, Smile, Link2 } from 'lucide-react';
import { formatDate, formatFileSize } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';
import useSettingsStore from '../../store/useSettingsStore';

const fileIcons = {
  image: ImageIcon,
  video: Video,
  audio: Music,
  document: FileText,
  sticker: Smile,
  gif: ImageIcon,
  link: Link2
};

export function FileCard({ file, isSelected, onSelect, onMediaClick, viewMode, className, disabled }) {
  const Icon = fileIcons[file.type] || FileText;
  const isMedia = file.type === 'image' || file.type === 'gif' || file.type === 'video' || file.type === 'audio' || file.type === 'sticker';
  const { appThemeColor } = useSettingsStore();

  const handleClick = () => {
    if (disabled) return;
    if (isMedia && onMediaClick) {
      onMediaClick();
    } else {
      onSelect(file.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      onDoubleClick={() => !disabled && onSelect(file.id)}
      className={cn(
        'relative transition-all',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:shadow-md',
        viewMode === 'grid'
          ? 'rounded-lg overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
          : 'flex items-center space-x-3 p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
        isSelected && 'ring-2 ring-whatsapp-green',
        className
      )}
    >
      {/* Selection checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onSelect(file.id);
          }}
          disabled={disabled}
          className="w-6 h-6 rounded border-2 flex items-center justify-center transition-colors bg-white dark:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            borderColor: isSelected ? appThemeColor : '#ccc',
            backgroundColor: isSelected ? appThemeColor : 'white'
          }}
        >
          {isSelected && <Check className="w-4 h-4 text-white" />}
        </button>
      </div>

      {viewMode === 'grid' ? (
        // Grid View
        <>
          <div className="aspect-square bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            {isMedia && file.url ? (
              file.type === 'image' || file.type === 'gif' || file.type === 'sticker' ? (
                <img src={file.url} alt={file.fileName} className="w-full h-full object-cover" />
              ) : file.type === 'video' ? (
                <video src={file.url} className="w-full h-full object-cover" />
              ) : (
                <Icon className="w-12 h-12 text-gray-400" />
              )
            ) : (
              <Icon className="w-12 h-12 text-gray-400" />
            )}
          </div>
          <div className="p-3">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {file.name}
            </p>
            {file.timestamp && !isNaN(new Date(file.timestamp)) && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {formatDate(file.timestamp, 'datetime')}
              </p>
            )}
            {file.fileSize && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatFileSize(file.fileSize)}
              </p>
            )}
          </div>
        </>
      ) : (
        // List View
        <>
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
            {isMedia && file.url && (file.type === 'image' || file.type === 'gif' || file.type === 'sticker') ? (
              <img src={file.url} alt={file.name} className="w-full h-full object-cover rounded-lg" />
            ) : (
              <Icon className="w-6 h-6 text-gray-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {file.name}
            </p>
            {file.timestamp && !isNaN(new Date(file.timestamp)) && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(file.timestamp, 'datetime')}
              </p>
            )}
            {file.fileSize && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatFileSize(file.fileSize)}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default FileCard;

/**
 * FilesGrid Component - Grid view of files
 */
import FileCard from './FileCard';
import { cn } from '../../utils/cn';

export function FilesGrid({ files, selectedFiles, onSelect, onMediaClick, className, disabledFiles }) {
  if (files.length === 0) {
    return (
      <div className={cn('flex items-center justify-center p-8', className)}>
        <p className="text-gray-500 dark:text-gray-400 text-center">
          No files found
        </p>
      </div>
    );
  }

  return (
    <div className={cn(
      'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4',
      className
    )}>
      {files.map((file, index) => (
        <FileCard
          key={file.id}
          file={file}
          isSelected={selectedFiles.includes(file.id)}
          onSelect={onSelect}
          onMediaClick={() => onMediaClick?.(file, index)}
          viewMode="grid"
          disabled={disabledFiles?.includes(file.id)}
        />
      ))}
    </div>
  );
}

export default FilesGrid;

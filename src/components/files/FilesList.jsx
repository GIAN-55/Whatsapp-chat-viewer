/**
 * FilesList Component - List view of files
 */
import FileCard from './FileCard';
import { cn } from '../../utils/cn';

export function FilesList({ files, selectedFiles, onSelect, onMediaClick, className, disabledFiles }) {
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
    <div className={cn('space-y-2', className)}>
      {files.map((file, index) => (
        <FileCard
          key={file.id}
          file={file}
          isSelected={selectedFiles.includes(file.id)}
          onSelect={onSelect}
          onMediaClick={() => onMediaClick?.(file, index)}
          viewMode="list"
          disabled={disabledFiles?.includes(file.id)}
        />
      ))}
    </div>
  );
}

export default FilesList;

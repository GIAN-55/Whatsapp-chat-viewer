/**
 * DateSeparator Component - Date divider between messages
 */
import { formatDate } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

export function DateSeparator({ date, className }) {
  return (
    <div className={cn('flex justify-center my-4', className)}>
      <div className="bg-gray-200 dark:bg-gray-700 px-4 py-1 rounded-full">
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {formatDate(date, 'long')}
        </span>
      </div>
    </div>
  );
}

export default DateSeparator;

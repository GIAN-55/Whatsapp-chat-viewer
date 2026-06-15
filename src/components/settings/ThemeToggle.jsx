/**
 * ThemeToggle Component - Toggle between light and dark theme
 */
import { Moon } from 'lucide-react';
import Button from '../shared/Button';
import { cn } from '../../utils/cn';

export function ThemeToggle({ isDark, onToggle, className }) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <div className="flex items-center space-x-3">
        <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        <span className="text-gray-900 dark:text-white">
          Dark Mode
        </span>
      </div>
      <button
        onClick={onToggle}
        className={cn(
          'w-12 h-6 rounded-full relative transition-colors',
          isDark ? 'bg-whatsapp-green' : 'bg-gray-300 dark:bg-gray-600'
        )}
      >
        <div
          className={cn(
            'w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform',
            isDark ? 'translate-x-6' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}

export default ThemeToggle;

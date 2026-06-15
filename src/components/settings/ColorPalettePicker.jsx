/**
 * ColorPalettePicker Component - Color picker for chat backgrounds and app theme
 */
import { cn } from '../../utils/cn';

const chatBackgroundColors = [
  '#dcf8c6', // Light green (default)
  '#c5e1a5',
  '#aed581',
  '#9ccc65',
  '#8bc34a',
  '#7cb342',
  '#689f38',
  '#558b2f',
  '#e3f2fd', // Light blue
  '#bbdefb',
  '#90caf9',
  '#64b5f6',
  '#fce4ec', // Light pink
  '#f8bbd9',
  '#f48fb1',
  '#f06292',
  '#fff3e0', // Light orange
  '#ffe0b2',
  '#ffcc80',
  '#ffb74d',
  '#f3e5f5', // Light purple
  '#e1bee7',
  '#ce93d8',
  '#ba68c8'
];

const appThemeColors = [
  '#25D366', // WhatsApp green (default)
  '#128C7E', // WhatsApp dark green
  '#075E54', // WhatsApp darker green
  '#34B7F1', // Blue
  '#53BDEB', // Light blue
  '#A259FF', // Purple
  '#FF7E50', // Orange
  '#FFC943', // Yellow
  '#E1306C', // Pink
  '#78C850', // Light green
  '#64D31C', // Bright green
  '#4CAF50', // Material green
  '#2196F3', // Material blue
  '#9C27B0', // Material purple
  '#FF9800', // Material orange
  '#F44336'  // Red
];

export function ColorPalettePicker({ currentColor, onChange, className, type = 'chat' }) {
  const colors = type === 'chat' ? chatBackgroundColors : appThemeColors;
  
  return (
    <div className={cn('space-y-3', className)}>
      <div className="grid grid-cols-8 gap-2">
        {colors.map((color) => (
          <button
            key={color}
            onClick={() => onChange(color)}
            className={cn(
              'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
              currentColor === color
                ? 'border-whatsapp-green scale-110'
                : 'border-gray-300 dark:border-gray-600'
            )}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
      
      <div className="flex items-center space-x-3">
        <label className="text-sm text-gray-600 dark:text-gray-400">
          Custom:
        </label>
        <input
          type="color"
          value={currentColor}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-8 rounded cursor-pointer"
        />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {currentColor}
        </span>
      </div>
    </div>
  );
}

export default ColorPalettePicker;

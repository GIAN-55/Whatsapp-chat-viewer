/**
 * Avatar Component - Reusable avatar display
 */
import { User } from 'lucide-react';
import { cn } from '../../utils/cn';

export function Avatar({ src, alt, size = 'md', className }) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  if (!src) {
    return (
      <div className={cn(
        'rounded-full bg-whatsapp-green flex items-center justify-center',
        sizes[size],
        className
      )}>
        <User className={cn('text-white', iconSizes[size])} />
      </div>
    );
  }

  return (
    <div className={cn(
      'rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700',
      sizes[size],
      className
    )}>
      <img
        src={src}
        alt={alt || 'Avatar'}
        className="w-full h-full object-cover"
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.parentElement.innerHTML = `<svg class="${iconSizes[size]} text-white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
        }}
      />
    </div>
  );
}

export default Avatar;

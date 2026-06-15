/**
 * LoadingSpinner Component - Reusable loading indicator
 */
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export function LoadingSpinner({ size = 'md', className }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <Loader2 
      className={cn(
        'animate-spin text-whatsapp-green',
        sizes[size],
        className
      )}
    />
  );
}

export default LoadingSpinner;

/**
 * cn - Utility function for merging Tailwind CSS classes
 * Simple implementation for className merging
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default cn;

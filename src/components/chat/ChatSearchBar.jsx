/**
 * ChatSearchBar Component - Search input for chats
 */
import { Search } from 'lucide-react';
import Input from '../shared/Input';
import { cn } from '../../utils/cn';

export function ChatSearchBar({ value, onChange, className }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
      <Input
        type="text"
        placeholder="Search chats..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10"
      />
    </div>
  );
}

export default ChatSearchBar;

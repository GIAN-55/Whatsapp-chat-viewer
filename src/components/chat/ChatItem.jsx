/**
 * ChatItem Component - Individual chat card in the chat list
 */
import Avatar from '../shared/Avatar';
import { getRelativeDate } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

export function ChatItem({ chat, onClick, isSelected, className }) {
  return (
    <div
      onClick={() => onClick(chat.id)}
      className={cn(
        'flex items-center space-x-3 p-4 rounded-lg cursor-pointer transition-colors',
        'hover:bg-gray-100 dark:hover:bg-gray-700',
        className
      )}
    >
      <Avatar src={chat.avatar} alt={chat.name} size="md" />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
            {chat.name}
          </h3>
          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
            {getRelativeDate(chat.lastMessage?.timestamp || chat.createdAt)}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
            {chat.lastMessage?.text || 'No messages yet'}
          </p>
        </div>
        
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {chat.messageCount} messages
          </span>
          {chat.fileCount > 0 && (
            <>
              <span className="text-gray-300 dark:text-gray-600">•</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {chat.fileCount} files
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatItem;

/**
 * MessageList Component - List of messages in conversation
 */
import { useRef, useEffect, forwardRef } from 'react';
import MessageBubble from './MessageBubble';
import DateSeparator from './DateSeparator';
import { cn } from '../../utils/cn';

export const MessageList = forwardRef(({ messages, isInverted, selectionMode, selectedMessages, onToggleSelection, searchQuery, className }, ref) => {
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isInverted, selectionMode]);

  if (messages.length === 0) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          No messages yet
        </p>
      </div>
    );
  }

  return (
    <div
      ref={ref || listRef}
      className={cn('flex-1 overflow-y-auto p-4 space-y-2', className)}
    >
      {messages.map((message, index) => {
        const showDateSeparator = index === 0 || 
          new Date(message.timestamp).toDateString() !== 
          new Date(messages[index - 1].timestamp).toDateString();

        return (
          <div key={message.id} data-message-id={message.id}>
            {showDateSeparator && (
              <DateSeparator date={message.timestamp} />
            )}
            <MessageBubble
              message={message}
              isInverted={isInverted}
              selectionMode={selectionMode}
              isSelected={selectedMessages?.has(message.id)}
              onToggleSelection={() => onToggleSelection?.(message.id)}
              searchQuery={searchQuery}
            />
          </div>
        );
      })}
    </div>
  );
});

MessageList.displayName = 'MessageList';

export default MessageList;

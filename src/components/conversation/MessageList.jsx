/**
 * MessageList Component - List of messages in conversation
 * Supports manual virtual scrolling for large chats (500,000+ messages)
 */
import { useRef, useEffect, forwardRef, useMemo, useState, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import DateSeparator from './DateSeparator';
import { cn } from '../../utils/cn';

const ITEM_HEIGHT = 120; // Estimated height per message
const OVERSCAN = 5; // Number of items to render outside viewport

export const MessageList = forwardRef(({ messages, isInverted, selectionMode, selectedMessages, onToggleSelection, searchQuery, onScroll, className }, ref) => {
  const listRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

  // Disable virtual scrolling - use regular scrolling for now
  const useVirtualScroll = false;

  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
    if (onScroll) onScroll(e);
  }, [onScroll]);

  const handleResize = useCallback(() => {
    if (listRef.current) {
      setContainerHeight(listRef.current.clientHeight);
    }
  }, []);

  useEffect(() => {
    if (listRef.current) {
      setContainerHeight(listRef.current.clientHeight || 600); // Default to 600px if 0
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [handleResize]);

  useEffect(() => {
    if (listRef.current && !useVirtualScroll) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isInverted, selectionMode, useVirtualScroll]);

  if (messages.length === 0) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          No messages yet
        </p>
      </div>
    );
  }

  // Virtual scrolling logic
  if (useVirtualScroll) {
    const totalHeight = messages.length * ITEM_HEIGHT;
    const safeContainerHeight = containerHeight || 600; // Ensure we have a height
    const startIndex = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN);
    const endIndex = Math.min(messages.length, Math.ceil((scrollTop + safeContainerHeight) / ITEM_HEIGHT) + OVERSCAN);
    const visibleMessages = messages.slice(startIndex, endIndex);
    const offsetY = startIndex * ITEM_HEIGHT;

    return (
      <div
        ref={ref || listRef}
        className={cn('flex-1 overflow-y-auto', className)}
        onScroll={handleScroll}
        style={{ position: 'relative' }}
      >
        <div style={{ height: totalHeight, position: 'relative' }}>
          <div style={{ transform: `translateY(${offsetY}px)` }}>
            {visibleMessages.map((message, index) => {
              const actualIndex = startIndex + index;
              const showDateSeparator = actualIndex === 0 || 
                new Date(message.timestamp).toDateString() !== 
                new Date(messages[actualIndex - 1].timestamp).toDateString();

              return (
                <div 
                  key={message.id} 
                  data-message-id={message.id}
                  style={{ height: ITEM_HEIGHT, minHeight: ITEM_HEIGHT }}
                >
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
        </div>
      </div>
    );
  }

  // Regular rendering for small chats
  return (
    <div
      ref={ref || listRef}
      className={cn('flex-1 overflow-y-auto p-4 space-y-2', className)}
      onScroll={onScroll}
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

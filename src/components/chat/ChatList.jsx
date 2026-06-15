/**
 * ChatList Component - Main list of chats
 */
import ChatItem from './ChatItem';
import { cn } from '../../utils/cn';

export function ChatList({ chats, selectedChatId, onChatSelect, onRename, onDelete, onUpdate, onSettings, className }) {
  if (chats.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center p-8', className)}>
        <p className="text-gray-500 dark:text-gray-400 text-center">
          No chats yet. Add a chat to get started.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {chats.map((chat) => (
        <ChatItem
          key={chat.id}
          chat={chat}
          onClick={onChatSelect}
          isSelected={chat.id === selectedChatId}
          onRename={onRename}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onSettings={onSettings}
        />
      ))}
    </div>
  );
}

export default ChatList;

/**
 * ChatItem Component - Individual chat card in the chat list
 */
import { useState } from 'react';
import { MoreVertical, Pencil, Trash2, RefreshCw, Settings } from 'lucide-react';
import Avatar from '../shared/Avatar';
import { getRelativeDate } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

export function ChatItem({ chat, onClick, isSelected, onRename, onDelete, onUpdate, onSettings, className }) {
  const [showMenu, setShowMenu] = useState(false);

  const handleRename = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onRename) onRename(chat);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onDelete) onDelete(chat);
  };

  const handleUpdate = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onUpdate) onUpdate(chat);
  };

  const handleSettings = (e) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onSettings) onSettings(chat);
  };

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
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
              {getRelativeDate(chat.lastMessage?.timestamp || chat.createdAt)}
            </span>
            {onRename && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <MoreVertical className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10 min-w-[120px]">
                    <button
                      onClick={handleRename}
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <Pencil className="w-4 h-4" />
                      <span>Rename</span>
                    </button>
                    {onUpdate && (
                      <button
                        onClick={handleUpdate}
                        className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Update</span>
                      </button>
                    )}
                    {onSettings && chat.isImported && (
                      <button
                        onClick={handleSettings}
                        className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Settings</span>
                      </button>
                    )}
                    <button
                      onClick={handleDelete}
                      className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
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

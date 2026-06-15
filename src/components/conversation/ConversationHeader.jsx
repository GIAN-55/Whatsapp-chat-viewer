/**
 * ConversationHeader Component - Header for conversation view
 */
import { ArrowLeft } from 'lucide-react';
import Avatar from '../shared/Avatar';
import Button from '../shared/Button';
import ChatMenu from './ChatMenu';
import { cn } from '../../utils/cn';

export function ConversationHeader({ chat, onBack, onMenuAction, className, isLoading = false, loadingAction = null }) {
  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10',
      className
    )}>
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="mr-3"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <Avatar src={chat?.avatar} alt={chat?.name} size="md" className="mr-3" />
        
        <div className="flex-1">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {chat?.name || 'Chat'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {chat?.isGroup ? 'Group chat' : 'Individual chat'}
          </p>
        </div>
        
        <ChatMenu
          onSearchMessages={() => onMenuAction?.('searchMessages')}
          onSearchByDate={() => onMenuAction?.('searchByDate')}
          onViewAttachments={() => onMenuAction?.('viewAttachments')}
          onInvertMessages={() => onMenuAction?.('invertMessages')}
          onGoToStart={() => onMenuAction?.('goToStart')}
          onGoToEnd={() => onMenuAction?.('goToEnd')}
          onSelectMessages={() => onMenuAction?.('selectMessages')}
          isLoading={isLoading}
          loadingAction={loadingAction}
        />
      </div>
    </div>
  );
}

export default ConversationHeader;

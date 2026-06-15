/**
 * ConversationPage Component - Page for viewing a conversation
 */
import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import { useMessageOperations } from '../hooks/useMessageOperations';
import useSettingsStore from '../store/useSettingsStore';
import { generateMockMessages } from '../data/mockData';
import indexedDBService from '../services/storage/indexedDBService';
import { MAX_MESSAGES_INITIAL_LOAD, MESSAGES_PER_PAGE } from '../utils/constants';
import ConversationHeader from '../components/conversation/ConversationHeader';
import MessageList from '../components/conversation/MessageList';
import MessageSearchBar from '../components/conversation/MessageSearchBar';
import DateSearchModal from '../components/conversation/DateSearchModal';
import LoadingSpinner from '../components/shared/LoadingSpinner';
import Button from '../components/shared/Button';
import { ExportMenu } from '../components/export/ExportMenu';

const LIGHT_BG = 'https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png';
const DARK_BG = 'https://camo.githubusercontent.com/c42c83df2fd1e442ef1e0ed69cc20d21f65308fc2f0dca2a8035360738d49c8c/68747470733a2f2f7765622e77686174736170702e636f6d2f696d672f62672d636861742d74696c652d6461726b5f61346265353132653731393562366237333364393131306234303866303735642e706e67';

export default function ConversationPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { selectedChat } = useChatOperations();
  const { theme, chatBackgroundColor } = useSettingsStore();
  const {
    currentChatId,
    searchQuery,
    searchResults,
    currentSearchIndex,
    isInverted,
    visibleMessages,
    messages,
    loadChat,
    searchMessages,
    toggleInversion,
    goToNextResult,
    goToPreviousResult,
    resetLoad,
    loadedCount
  } = useMessageOperations();

  const [showSearch, setShowSearch] = useState(false);
  const [showDateSearch, setShowDateSearch] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState(new Set());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const messageListRef = useRef(null);
  const [allMessages, setAllMessages] = useState([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null);

  useEffect(() => {
    if (chatId && chatId !== currentChatId) {
      
      // Reset loaded state when switching chats
      resetLoad();
      setAllMessages([]);
      setIsNavigating(true);
      
      // Check if this is an imported chat
      if (selectedChat && selectedChat.isImported) {
        // Load messages from IndexedDB - no limit to load all messages
        indexedDBService.getMessages(chatId).then(messages => {
          // Sort messages from oldest to newest
          const sortedMessages = messages.sort((a, b) => {
            const dateA = new Date(a.timestamp);
            const dateB = new Date(b.timestamp);
            return dateA - dateB;
          });
          setAllMessages(sortedMessages);
          
          // For large chats (>5000 messages), load from oldest first
          if (sortedMessages.length > 5000) {
            const initialMessages = sortedMessages.slice(0, MAX_MESSAGES_INITIAL_LOAD);
            loadChat(chatId, initialMessages);
          } else {
            // For smaller chats, load newest messages first
            const initialMessages = sortedMessages.slice(-MAX_MESSAGES_INITIAL_LOAD);
            loadChat(chatId, initialMessages);
          }
          setIsNavigating(false);
        }).catch(error => {
          console.error('Error loading messages from IndexedDB:', error);
          loadChat(chatId, []);
          setIsNavigating(false);
        });
      } else if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        // Load mock messages for this chat
        const mockMessages = generateMockMessages(chatId, 100);
        setAllMessages(mockMessages);
        loadChat(chatId, mockMessages);
        setIsNavigating(false);
      } else {
        // No messages available
        loadChat(chatId, []);
        setIsNavigating(false);
      }
    }
  }, [chatId, currentChatId]);

  // Infinite scroll handler - load older messages when scrolling up
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    
    // If loadAll is active, load all messages in chunks
    if (loadAll && !isLoadingMore && loadedCount < allMessages.length) {
      loadMoreMessages();
      return;
    }
    
    // Check if user scrolled near top (within 100px) to load older messages
    if (scrollTop < 100 && !isLoadingMore && loadedCount < allMessages.length) {
      loadMoreMessages();
    }
    
    // Also load more if we're not at the top but have many messages loaded
    // This helps with large chats to load progressively
    if (scrollTop < 500 && !isLoadingMore && loadedCount < allMessages.length && loadedCount >= MAX_MESSAGES_INITIAL_LOAD) {
      loadMoreMessages();
    }
    
    // Stop loadAll if user scrolls down (cancel full load)
    if (loadAll && scrollTop > 500) {
      setLoadAll(false);
    }
  };

  const loadMoreMessages = () => {
    if (isLoadingMore || loadedCount >= allMessages.length) return;
    
    setIsLoadingMore(true);
    // Load larger chunks when loadAll is active
    const chunkSize = loadAll ? 1000 : MESSAGES_PER_PAGE;
    
    // Determine if we're loading from oldest (large chat) or newest (small chat)
    const isLargeChat = allMessages.length > 5000;
    let newMessages;
    
    if (isLargeChat) {
      // Loading from oldest - load newer messages as we scroll down
      const newCount = Math.min(loadedCount + chunkSize, allMessages.length);
      newMessages = allMessages.slice(0, newCount);
    } else {
      // Loading from newest - load older messages as we scroll up
      const newCount = Math.min(loadedCount + chunkSize, allMessages.length);
      newMessages = allMessages.slice(-newCount);
    }
    
    // Maintain scroll position
    const currentScrollTop = messageListRef.current?.scrollTop || 0;
    const currentScrollHeight = messageListRef.current?.scrollHeight || 0;
    
    setTimeout(() => {
      loadChat(chatId, newMessages);
      setIsLoadingMore(false);
      
      // Restore scroll position after loading more messages
      setTimeout(() => {
        if (messageListRef.current) {
          const newScrollHeight = messageListRef.current.scrollHeight;
          const scrollDiff = newScrollHeight - currentScrollHeight;
          messageListRef.current.scrollTop = currentScrollTop + scrollDiff;
        }
      }, 50);
    }, 100);
  };

  // Keyboard shortcut for search (Ctrl+F or Cmd+F)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowSearch(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleBack = () => {
    navigate('/');
  };

  const handleSearch = (query) => {
    // Search in all messages, not just visible ones
    if (!query.trim()) {
      searchMessages('');
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    const results = allMessages.filter(msg => 
      msg.text?.toLowerCase().includes(lowerQuery) ||
      msg.sender?.toLowerCase().includes(lowerQuery)
    );
    
    // Store search results in the conversation store
    searchMessages(query);
  };

  const handleNavigateSearch = (direction) => {
    if (direction === 'next') {
      goToNextResult();
    } else {
      goToPreviousResult();
    }
    
    // Scroll to the current search result
    if (searchResults.length > 0 && currentSearchIndex >= 0) {
      const currentResult = searchResults[currentSearchIndex];
      const messageElement = messageListRef.current?.querySelector(`[data-message-id="${currentResult.id}"]`);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleCloseSearch = () => {
    setShowSearch(false);
    searchMessages('');
  };

  const handleClearSearch = () => {
    searchMessages('');
  };

  const handleMenuAction = (action) => {
    setLoadingAction(action);
    
    switch (action) {
      case 'searchMessages':
        setShowSearch(!showSearch);
        setLoadingAction(null);
        break;
      case 'searchByDate':
        setShowDateSearch(true);
        setLoadingAction(null);
        break;
      case 'viewAttachments':
        navigate(`/conversation/${chatId}/attachments`);
        setLoadingAction(null);
        break;
      case 'invertMessages':
        toggleInversion();
        setLoadingAction(null);
        break;
      case 'goToStart':
        // Load all messages and scroll to first
        if (allMessages.length > 0) {
          setIsNavigating(true);
          loadChat(chatId, allMessages);
          // Wait for messages to be loaded then scroll
          setTimeout(() => {
            if (messageListRef.current) {
              messageListRef.current.scrollTop = 0;
            }
            setIsNavigating(false);
            setLoadingAction(null);
          }, 500);
        } else {
          setLoadingAction(null);
        }
        break;
      case 'goToEnd':
        // Load all messages and scroll to last
        if (allMessages.length > 0) {
          setIsNavigating(true);
          loadChat(chatId, allMessages);
          // Wait for messages to be loaded then scroll
          setTimeout(() => {
            if (messageListRef.current) {
              messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
            }
            setIsNavigating(false);
            setLoadingAction(null);
          }, 500);
        } else {
          setLoadingAction(null);
        }
        break;
      case 'selectMessages':
        setSelectionMode(!selectionMode);
        setSelectedMessages(new Set());
        setLoadingAction(null);
        break;
      default:
        setLoadingAction(null);
        break;
    }
  };

  const handleDateSearch = ({ date }) => {
    if (!date) {
      // Clear filter - show all messages
      searchMessages('');
      setShowDateSearch(false);
      return;
    }

    // Filter messages by selected date
    const filteredMessages = visibleMessages.filter(msg => {
      const msgDate = new Date(msg.timestamp).toISOString().split('T')[0];
      return msgDate === date;
    });

    if (filteredMessages.length === 0) {
      alert('No messages found on the selected date');
      return;
    }

    // Find the first message on the selected date and scroll to it
    const firstMessage = filteredMessages[0];
    const messageIndex = visibleMessages.findIndex(m => m.id === firstMessage.id);
    
    if (messageIndex !== -1 && messageListRef.current) {
      // Calculate scroll position
      const messageElements = messageListRef.current.children;
      if (messageElements[messageIndex]) {
        messageElements[messageIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    setShowDateSearch(false);
  };

  // Calculate min and max dates from messages
  const getDateRange = () => {
    if (messages.length === 0) return { minDate: '', maxDate: '' };
    
    const dates = messages.map(msg => new Date(msg.timestamp).toISOString().split('T')[0]);
    const minDate = dates.reduce((min, d) => d < min ? d : min, dates[0]);
    const maxDate = dates.reduce((max, d) => d > max ? d : max, dates[0]);
    
    return { minDate, maxDate };
  };

  const { minDate, maxDate } = getDateRange();

  const handleToggleMessageSelection = (messageId) => {
    const newSelection = new Set(selectedMessages);
    if (newSelection.has(messageId)) {
      newSelection.delete(messageId);
    } else {
      // Limit to 30 messages max
      if (newSelection.size >= 30) {
        alert('Maximum 30 messages can be selected for export');
        return;
      }
      newSelection.add(messageId);
    }
    setSelectedMessages(newSelection);
  };

  const handleCopySelected = () => {
    const selectedMessageTexts = visibleMessages
      .filter(msg => selectedMessages.has(msg.id))
      .map(msg => {
        const timestamp = new Date(msg.timestamp).toLocaleString();
        const sender = msg.sender || 'Unknown';
        return `[${timestamp}] ${sender}: ${msg.text || ''}`;
      })
      .join('\n\n');
    
    navigator.clipboard.writeText(selectedMessageTexts).then(() => {
      alert(`${selectedMessages.size} messages copied to clipboard`);
    }).catch(err => {
      alert('Failed to copy messages');
    });
  };

  const handleExportSelected = () => {
    if (selectedMessages.size > 0) {
      setShowExportMenu(true);
    }
  };

  const backgroundStyle = {
    backgroundImage: `url(${theme === 'dark' ? DARK_BG : LIGHT_BG})`,
    backgroundSize: 'auto',
    backgroundPosition: 'center',
    backgroundRepeat: 'repeat',
    backgroundColor: theme === 'dark' ? '#0a192f' : chatBackgroundColor
  };

  const backgroundOverlayStyle = theme === 'dark' ? {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `url(${DARK_BG})`,
    backgroundSize: 'auto',
    backgroundPosition: 'center',
    backgroundRepeat: 'repeat',
    backgroundColor: '#0a192f',
    filter: 'brightness(0.5)',
    pointerEvents: 'none',
    zIndex: 0
  } : {};

  if (!selectedChat) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">
          Chat not found
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative" style={backgroundStyle}>
      {theme === 'dark' && <div style={backgroundOverlayStyle} />}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Header */}
        <ConversationHeader
          chat={selectedChat}
          onBack={handleBack}
          onMenuAction={handleMenuAction}
          isLoading={isNavigating || isLoadingMore}
          loadingAction={loadingAction}
        />

      {/* Selection Toolbar */}
      {selectionMode && (
        <div className="sticky top-16 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {selectedMessages.size} selected
          </span>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopySelected}
              className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Copy
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportSelected}
              className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Export
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectionMode(false)}
              className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Search Bar */}
      {showSearch && (
        <div className="sticky top-16 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <MessageSearchBar
            value={searchQuery}
            onChange={handleSearch}
            resultCount={searchResults.length}
            currentIndex={currentSearchIndex}
            onNavigate={handleNavigateSearch}
            onClose={handleCloseSearch}
            onClear={handleClearSearch}
          />
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 overflow-hidden relative">
        {isNavigating && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-900/50 z-10">
            <LoadingSpinner size="lg" />
          </div>
        )}
        <MessageList
          ref={messageListRef}
          messages={visibleMessages}
          isInverted={isInverted}
          selectionMode={selectionMode}
          selectedMessages={selectedMessages}
          onToggleSelection={handleToggleMessageSelection}
          searchQuery={searchQuery}
          onScroll={handleScroll}
        />
      </div>

      {/* Date Search Modal */}
      <DateSearchModal
        isOpen={showDateSearch}
        onClose={() => setShowDateSearch(false)}
        onSearch={handleDateSearch}
        minDate={minDate}
        maxDate={maxDate}
      />

      {/* Export Menu */}
      <ExportMenu
        isOpen={showExportMenu}
        onClose={() => setShowExportMenu(false)}
        selectedItems={[]}
        fileType={null}
        chatName={selectedChat?.name || 'Chat'}
        messages={Array.from(selectedMessages).map(id => messages.find(m => m.id === id)).filter(Boolean)}
      />
      </div>
    </div>
  );
}

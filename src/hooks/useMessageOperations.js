/**
 * useMessageOperations - Custom hook for message-related operations
 * Encapsulates message logic using useConversationStore and messageService
 */
import useConversationStore from '../store/useConversationStore';

export function useMessageOperations() {
  const {
    messages,
    currentChatId,
    searchQuery,
    searchResults,
    currentSearchIndex,
    isInverted,
    loadedCount,
    isLoading,
    setMessages,
    setCurrentChatId,
    setSearchQuery,
    toggleInversion,
    loadMoreMessages,
    resetLoadedCount,
    setLoadedCount,
    setIsLoading,
    navigateSearchResults,
    getVisibleMessages,
    getGroupedMessages,
    getFilteredMessages,
    getFilteredMessagesByDate
  } = useConversationStore();

  const searchMessages = (query) => {
    setSearchQuery(query);
  };

  const goToNextResult = () => {
    navigateSearchResults('next');
  };

  const goToPreviousResult = () => {
    navigateSearchResults('previous');
  };

  const loadMore = () => {
    loadMoreMessages();
  };

  const resetLoad = () => {
    resetLoadedCount();
  };

  const loadChat = (chatId, chatMessages) => {
    setCurrentChatId(chatId);
    setMessages(chatMessages);
    setLoadedCount(chatMessages.length);
  };

  return {
    // State
    messages,
    currentChatId,
    searchQuery,
    searchResults,
    currentSearchIndex,
    isInverted,
    loadedCount,
    isLoading,
    
    // Computed
    visibleMessages: getVisibleMessages(),
    groupedMessages: getGroupedMessages(),
    
    // Actions
    loadChat,
    searchMessages,
    toggleInversion,
    loadMore,
    resetLoad,
    goToNextResult,
    goToPreviousResult,
    setIsLoading,
    setMessages,
    setLoadedCount,
    
    // Filter methods
    filterMessages: getFilteredMessages,
    filterMessagesByDate: getFilteredMessagesByDate
  };
}

export default useMessageOperations;

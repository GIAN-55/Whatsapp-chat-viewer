/**
 * useChatOperations - Custom hook for chat-related operations
 * Encapsulates chat logic using useChatStore and chatService
 */
import useChatStore from '../store/useChatStore';

export function useChatOperations() {
  const {
    chats,
    selectedChatId,
    searchQuery,
    setChats,
    selectChat,
    addChat,
    removeChat,
    setSearchQuery,
    getFilteredChats,
    getSortedChats,
    getSelectedChat
  } = useChatStore();

  const searchChats = (query) => {
    setSearchQuery(query);
  };

  const deleteChat = (chatId) => {
    removeChat(chatId);
  };

  const createChat = (chatData) => {
    const newChat = {
      id: `chat-${Date.now()}`,
      ...chatData,
      createdAt: new Date().toISOString(),
      messageCount: 0,
      fileCount: 0,
      isInverted: false
    };
    addChat(newChat);
    return newChat;
  };

  return {
    // State
    chats,
    selectedChatId,
    searchQuery,
    
    // Computed
    filteredChats: getFilteredChats(),
    sortedChats: getSortedChats(),
    selectedChat: getSelectedChat(),
    
    // Actions
    selectChat,
    searchChats,
    deleteChat,
    createChat,
    setChats
  };
}

export default useChatOperations;

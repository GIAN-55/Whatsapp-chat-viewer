/**
 * Conversation Store - Zustand store for conversation state management
 * Connects to messageService for operations
 */
import { create } from 'zustand';
import * as messageService from '../services/messageService';
import { MAX_MESSAGES_INITIAL_LOAD, MESSAGES_PER_PAGE } from '../utils/constants';

const useConversationStore = create((set, get) => ({
  // State
  messages: [],
  currentChatId: null,
  searchQuery: '',
  searchResults: [],
  currentSearchIndex: -1,
  isInverted: false,
  loadedCount: MAX_MESSAGES_INITIAL_LOAD,
  isLoading: false,

  // Actions
  setMessages: (messages) => set({ messages }),
  
  setCurrentChatId: (chatId) => set({ 
    currentChatId: chatId,
    loadedCount: MAX_MESSAGES_INITIAL_LOAD,
    searchQuery: '',
    searchResults: [],
    currentSearchIndex: -1
  }),
  
  setSearchQuery: (query) => {
    const { messages } = get();
    const results = messageService.searchMessages(messages, query);
    set({ 
      searchQuery: query, 
      searchResults: results,
      currentSearchIndex: results.length > 0 ? 0 : -1
    });
  },
  
  toggleInversion: () => set((state) => ({ 
    isInverted: !state.isInverted
  })),
  
  loadMoreMessages: () => set((state) => {
    const totalMessages = state.messages.length;
    const nextCount = Math.min(totalMessages, state.loadedCount + MESSAGES_PER_PAGE);
    return { loadedCount: nextCount };
  }),
  
  setLoadedCount: (count) => set((state) => {
    const totalMessages = state.messages.length;
    const nextCount = Math.max(0, Math.min(totalMessages, count));
    return { loadedCount: nextCount };
  }),
  
  resetLoadedCount: () => set({ loadedCount: MAX_MESSAGES_INITIAL_LOAD }),
  
  setIsLoading: (isLoading) => set({ isLoading }),
  
  navigateSearchResults: (direction) => set((state) => {
    const newIndex = messageService.navigateResults(
      state.searchResults,
      state.currentSearchIndex,
      direction
    );
    return { currentSearchIndex: newIndex };
  }),
  
  // Computed getters using services
  getVisibleMessages: () => {
    const { messages, loadedCount, searchQuery } = get();
    
    if (searchQuery) {
      // Return all messages when searching
      return messages;
    }
    
    // Return loaded messages from the end (latest)
    return messageService.getMessages(messages, loadedCount, messages.length - loadedCount);
  },
  
  getGroupedMessages: () => {
    const visible = get().getVisibleMessages();
    return messageService.groupMessagesByDate(visible);
  },
  
  getFilteredMessages: (query) => {
    const { messages } = get();
    return messageService.filterMessages(messages, query);
  },
  
  getFilteredMessagesByDate: (fromDate, toDate) => {
    const { messages } = get();
    return messageService.filterMessagesByDate(messages, fromDate, toDate);
  }
}));

export default useConversationStore;

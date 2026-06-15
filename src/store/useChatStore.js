/**
 * Chat Store - Zustand store for chat state management
 * Connects to chatService for operations
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as chatService from '../services/chatService';

const useChatStore = create(
  persist(
    (set, get) => ({
      // State
      chats: [],
      selectedChatId: null,
      searchQuery: '',

      // Actions
      setChats: (chats) => set({ chats }),
      
      selectChat: (chatId) => set({ selectedChatId: chatId }),
      
      addChat: (chat) => set((state) => ({
        chats: [...state.chats, chat]
      })),
      
      removeChat: (chatId) => set((state) => ({
        chats: state.chats.filter(chat => chat.id !== chatId),
        selectedChatId: state.selectedChatId === chatId ? null : state.selectedChatId
      })),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      // Computed getters using services
      getFilteredChats: () => {
        const { chats, searchQuery } = get();
        return chatService.filterChats(chats, searchQuery);
      },
      
      getSortedChats: () => {
        const filtered = get().getFilteredChats();
        return chatService.sortChats(filtered);
      },
      
      getSelectedChat: () => {
        const { chats, selectedChatId } = get();
        return chatService.getChatById(chats, selectedChatId);
      }
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        chats: state.chats.map(chat => ({
          id: chat.id,
          name: chat.name,
          avatar: chat.avatar,
          isGroup: chat.isGroup,
          messageCount: chat.messageCount,
          mediaCount: chat.mediaCount,
          fileCount: chat.fileCount,
          linkCount: chat.linkCount,
          isImported: chat.isImported,
          createdAt: chat.createdAt
        })),
        selectedChatId: state.selectedChatId
      })
    }
  )
);

export default useChatStore;

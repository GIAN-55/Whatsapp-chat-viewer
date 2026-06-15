/**
 * Import Store - Zustand store for import state management
 * Manages import operations, progress, and imported chat metadata
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useImportStore = create(
  persist(
    (set, get) => ({
      // State
      importedChats: [], // Metadata for imported chats
      importState: 'idle', // idle, importing, completed, cancelled, error
      importProgress: {
        stage: null,
        percentage: 0,
        message: '',
        processed: 0,
        total: 0
      },
      currentImport: null, // Current import being processed
      importError: null,

      // Actions
      setImportState: (state) => set({ importState: state }),
      
      setImportProgress: (progress) => set((state) => ({
        importProgress: { ...state.importProgress, ...progress }
      })),
      
      setCurrentImport: (importData) => set({ currentImport: importData }),
      
      setImportError: (error) => set({ importError: error }),
      
      resetImport: () => set({
        importState: 'idle',
        importProgress: {
          stage: null,
          percentage: 0,
          message: '',
          processed: 0,
          total: 0
        },
        currentImport: null,
        importError: null
      }),
      
      addImportedChat: (chatMetadata) => set((state) => ({
        importedChats: [...state.importedChats, chatMetadata]
      })),
      
      removeImportedChat: (chatId) => set((state) => ({
        importedChats: state.importedChats.filter(chat => chat.id !== chatId)
      })),
      
      updateImportedChat: (chatId, updates) => set((state) => ({
        importedChats: state.importedChats.map(chat =>
          chat.id === chatId ? { ...chat, ...updates } : chat
        )
      })),
      
      // Computed getters
      getImportedChatById: (chatId) => {
        const { importedChats } = get();
        return importedChats.find(chat => chat.id === chatId);
      },
      
      getImportedChatBySourceFile: (sourceFile) => {
        const { importedChats } = get();
        return importedChats.find(chat => chat.sourceFile === sourceFile);
      },
      
      isChatImported: (chatId) => {
        const { importedChats } = get();
        return importedChats.some(chat => chat.id === chatId);
      },
      
      getTotalImportedChats: () => {
        const { importedChats } = get();
        return importedChats.length;
      },
      
      getTotalImportedMessages: () => {
        const { importedChats } = get();
        return importedChats.reduce((sum, chat) => sum + (chat.messageCount || 0), 0);
      },
      
      getTotalImportedFiles: () => {
        const { importedChats } = get();
        return importedChats.reduce((sum, chat) => sum + (chat.fileCount || 0), 0);
      }
    }),
    {
      name: 'import-storage',
      partialize: (state) => ({
        importedChats: state.importedChats
        // Don't persist transient import state
      })
    }
  )
);

export default useImportStore;

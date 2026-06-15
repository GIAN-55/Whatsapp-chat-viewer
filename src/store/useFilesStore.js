/**
 * Files Store - Zustand store for files state management
 * Connects to fileService, filterService, and sortService for operations
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as fileService from '../services/fileService';
import * as filterService from '../services/filterService';
import * as sortService from '../services/sortService';
import { FILE_TYPES, VIEW_MODES, SORT_ORDERS } from '../utils/constants';

const useFilesStore = create(
  persist(
    (set, get) => ({
      // State
      files: [],
      selectedFiles: [],
      fileTypeFilter: FILE_TYPES.ALL,
      chatFilter: null,
      viewMode: VIEW_MODES.GRID,
      sortOrder: SORT_ORDERS.DESC,
      searchQuery: '',
      fromDate: null,
      toDate: null,

      // Actions
      setFiles: (files) => set((state) => ({ 
        files: typeof files === 'function' ? files(state.files) : files 
      })),
      
      selectFile: (fileId) => set((state) => ({
        selectedFiles: state.selectedFiles.includes(fileId)
          ? state.selectedFiles
          : [...state.selectedFiles, fileId]
      })),
      
      deselectFile: (fileId) => set((state) => ({
        selectedFiles: state.selectedFiles.filter(id => id !== fileId)
      })),
      
      toggleFileSelection: (fileId) => set((state) => ({
        selectedFiles: state.selectedFiles.includes(fileId)
          ? state.selectedFiles.filter(id => id !== fileId)
          : [...state.selectedFiles, fileId]
      })),
      
      selectAll: () => set((state) => ({
        selectedFiles: state.getFilteredFiles().map(file => file.id)
      })),
      
      clearSelection: () => set({ selectedFiles: [] }),
      
      setFilter: (filter) => set({ fileTypeFilter: filter }),
      
      setChatFilter: (chatId) => set({ chatFilter: chatId }),
      
      setViewMode: (mode) => set({ viewMode: mode }),
      
      setSortOrder: (order) => set({ sortOrder: order }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      setDateRange: (fromDate, toDate) => set({ fromDate, toDate }),
      
      resetFilters: () => set({
        fileTypeFilter: FILE_TYPES.ALL,
        chatFilter: null,
        searchQuery: '',
        fromDate: null,
        toDate: null
      }),
      
      // Computed getters using services
      getFilteredFiles: () => {
        const { files, fileTypeFilter, chatFilter, searchQuery, fromDate, toDate } = get();
        
        if (!Array.isArray(files)) {
          console.error('getFilteredFiles: files is not an array', files);
          return [];
        }
        
        let filtered = filterService.filterByFileType(files, fileTypeFilter);
        
        if (chatFilter) {
          filtered = filterService.filterByChat(filtered, chatFilter);
        }
        
        if (fromDate || toDate) {
          filtered = filterService.filterByDateRange(filtered, fromDate, toDate);
        }
        
        if (searchQuery) {
          const lowerQuery = searchQuery.toLowerCase();
          filtered = filtered.filter(file => 
            file.name?.toLowerCase().includes(lowerQuery)
          );
        }
        
        return filtered;
      },
      
      getSortedFiles: () => {
        const filtered = get().getFilteredFiles();
        const { sortOrder } = get();
        return sortService.sortByDate(filtered, sortOrder);
      },
      
      getSelectedFileObjects: () => {
        const { files, selectedFiles } = get();
        if (!Array.isArray(files)) {
          console.error('getSelectedFileObjects: files is not an array', files);
          return [];
        }
        return files.filter(file => selectedFiles.includes(file.id));
      },
      
      getFilesByType: (type) => {
        const { files } = get();
        return fileService.getFilesByType(files, type);
      },
      
      getAllFiles: () => {
        const { files } = get();
        return fileService.getAllFiles(files);
      }
    }),
    {
      name: 'files-storage',
      partialize: (state) => ({
        viewMode: state.viewMode,
        sortOrder: state.sortOrder
      })
    }
  )
);

export default useFilesStore;

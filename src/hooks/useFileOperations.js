/**
 * useFileOperations - Custom hook for file-related operations
 * Encapsulates file logic using useFilesStore and fileService
 */
import useFilesStore from '../store/useFilesStore';
import * as exportService from '../services/exportService';

export function useFileOperations() {
  const {
    files,
    selectedFiles,
    fileTypeFilter,
    chatFilter,
    viewMode,
    sortOrder,
    searchQuery,
    fromDate,
    toDate,
    setFiles,
    selectFile,
    deselectFile,
    toggleFileSelection,
    selectAll,
    clearSelection,
    setFilter,
    setChatFilter,
    setViewMode,
    setSortOrder,
    setSearchQuery,
    setDateRange,
    resetFilters,
    getFilteredFiles,
    getSortedFiles,
    getSelectedFileObjects,
    getFilesByType,
    getAllFiles
  } = useFilesStore();

  const selectFileById = (fileId) => {
    selectFile(fileId);
  };

  const deselectFileById = (fileId) => {
    deselectFile(fileId);
  };

  const toggleSelection = (fileId) => {
    const file = files.find(f => f.id === fileId);
    if (!file) {
      toggleFileSelection(fileId);
      return;
    }
    
    // Check if selecting a sticker/gif and prevent mixing static/animated
    if (file.type === 'sticker') {
      const selectedObjects = getSelectedFileObjects();
      const hasStatic = selectedObjects.some(f => f.type === 'sticker' && !f.isAnimated);
      const hasAnimated = selectedObjects.some(f => f.type === 'sticker' && f.isAnimated);
      
      // If trying to select a static sticker but already have animated selected
      if (!file.isAnimated && hasAnimated) {
        alert('Cannot mix static and animated stickers');
        return;
      }
      
      // If trying to select an animated sticker but already have static selected
      if (file.isAnimated && hasStatic) {
        alert('Cannot mix static and animated stickers');
        return;
      }
    }
    
    toggleFileSelection(fileId);
  };

  const selectAllFiles = () => {
    selectAll();
  };

  const clearAllSelection = () => {
    clearSelection();
  };

  const filterByType = (type) => {
    // Clear selection when changing file type
    clearSelection();
    setFilter(type);
  };

  const filterByChat = (chatId) => {
    setChatFilter(chatId);
  };

  const setGridView = () => {
    setViewMode('grid');
  };

  const setListView = () => {
    setViewMode('list');
  };

  const sortByDate = (order) => {
    setSortOrder(order);
  };

  const searchFiles = (query) => {
    setSearchQuery(query);
  };

  const setDateFilter = (fromDate, toDate) => {
    setDateRange(fromDate, toDate);
  };

  const resetAllFilters = () => {
    resetFilters();
  };

  const exportSelectedImages = async () => {
    const selected = getSelectedFileObjects();
    const images = selected.filter(file => file.type === 'image');
    await exportService.exportImages(images);
  };

  const exportSelectedVideos = async () => {
    const selected = getSelectedFileObjects();
    const videos = selected.filter(file => file.type === 'video');
    await exportService.exportVideos(videos);
  };

  const exportSelectedDocuments = async () => {
    const selected = getSelectedFileObjects();
    const documents = selected.filter(file => file.type === 'document');
    await exportService.exportDocuments(documents);
  };

  const exportSelectedAudios = async () => {
    const selected = getSelectedFileObjects();
    const audios = selected.filter(file => file.type === 'audio');
    await exportService.exportAudios(audios);
  };

  const exportSelectedLinks = async () => {
    const selected = getSelectedFileObjects();
    const links = selected.filter(file => file.type === 'link');
    await exportService.exportLinks(links);
  };

  const selectStickersForPack = (stickers) => {
    return exportService.selectStickers(stickers);
  };

  return {
    // State
    files,
    selectedFiles,
    fileTypeFilter,
    chatFilter,
    viewMode,
    sortOrder,
    searchQuery,
    fromDate,
    toDate,
    
    // Computed
    filteredFiles: getFilteredFiles(),
    sortedFiles: getSortedFiles(),
    selectedFileObjects: getSelectedFileObjects(),
    
    // Selection actions
    selectFileById,
    deselectFileById,
    toggleSelection,
    selectAllFiles,
    clearAllSelection,
    
    // Filter actions
    filterByType,
    filterByChat,
    searchFiles,
    setDateFilter,
    resetAllFilters,
    
    // View actions
    setViewMode,
    setSortOrder,
    setGridView,
    setListView,
    sortByDate,
    
    // Export actions
    exportSelectedImages,
    exportSelectedVideos,
    exportSelectedDocuments,
    exportSelectedAudios,
    exportSelectedLinks,
    selectStickersForPack,
    
    // Data actions
    setFiles,
    getFilesByType,
    getAllFiles
  };
}

export default useFileOperations;

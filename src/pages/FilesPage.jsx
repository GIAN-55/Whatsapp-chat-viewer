/**
 * FilesPage Component - Page for viewing and managing files
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import { useFileOperations } from '../hooks/useFileOperations';
import useUIStore from '../store/useUIStore';
import { generateMockFiles, generateMockMessages } from '../data/mockData';
import FilesHeader from '../components/files/FilesHeader';
import FilesFilterBar from '../components/files/FilesFilterBar';
import FilesGrid from '../components/files/FilesGrid';
import FilesList from '../components/files/FilesList';
import SelectionToolbar from '../components/files/SelectionToolbar';
import MediaViewerModal from '../components/files/MediaViewerModal';
import BottomNavigation from '../components/shared/BottomNavigation';
import { TABS, FILE_TYPES } from '../utils/constants';

export default function FilesPage() {
  const navigate = useNavigate();
  const { currentTab, setTab } = useUIStore();
  const { chats } = useChatOperations();
  const {
    files,
    selectedFiles,
    fileTypeFilter,
    viewMode,
    sortOrder,
    searchQuery,
    sortedFiles,
    filterByType,
    setViewMode,
    setSortOrder,
    searchFiles,
    toggleSelection,
    selectAllFiles,
    clearAllSelection,
    exportSelectedImages,
    setFiles
  } = useFileOperations();

  // Load mock files on mount
  useEffect(() => {
    if (chats.length > 0 && import.meta.env.VITE_USE_MOCK_DATA !== 'false') {
      // Generate mock files from chats
      const allFiles = [];
      
      chats.forEach(chat => {
        const messages = generateMockMessages(chat.id, 100);
        const chatFiles = generateMockFiles(messages);
        allFiles.push(...chatFiles);
      });
      
      setFiles(allFiles);
    }
    
    setTab(TABS.FILES);
  }, [chats.length]);

  const handleExport = async () => {
    await exportSelectedImages();
  };

  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);
  const [mediaViewerIndex, setMediaViewerIndex] = useState(0);

  const handleMediaClick = (file, index) => {
    if (file.type === 'image' || file.type === 'gif' || file.type === 'video' || file.type === 'audio' || file.type === 'sticker') {
      setMediaViewerIndex(index);
      setMediaViewerOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Files
          </h1>
        </div>
      </div>

      {/* File Type Tabs */}
      <div className="sticky top-0 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <FilesHeader
          currentFilter={fileTypeFilter}
          onFilterChange={filterByType}
        />
      </div>

      {/* Filter Bar */}
      <div className="sticky top-12 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <FilesFilterBar
          searchQuery={searchQuery}
          onSearchChange={searchFiles}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
        />
      </div>

      {/* Selection Toolbar */}
      <SelectionToolbar
        selectedCount={selectedFiles.length}
        totalCount={sortedFiles.length}
        onSelectAll={selectAllFiles}
        onClearSelection={clearAllSelection}
        onExport={handleExport}
      />

      {/* Files Display */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        {viewMode === 'grid' ? (
          <FilesGrid
            files={sortedFiles}
            selectedFiles={selectedFiles}
            onSelect={toggleSelection}
            onMediaClick={handleMediaClick}
          />
        ) : (
          <FilesList
            files={sortedFiles}
            selectedFiles={selectedFiles}
            onSelect={toggleSelection}
            onMediaClick={handleMediaClick}
          />
        )}
      </div>

      {/* Media Viewer Modal */}
      <MediaViewerModal
        isOpen={mediaViewerOpen}
        onClose={() => setMediaViewerOpen(false)}
        files={sortedFiles}
        initialIndex={mediaViewerIndex}
      />

      {/* Bottom Navigation */}
      <BottomNavigation
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === TABS.CHATS) {
            navigate('/');
          } else if (tab === TABS.SETTINGS) {
            navigate('/settings');
          }
        }}
      />
    </div>
  );
}

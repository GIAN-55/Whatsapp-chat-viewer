/**
 * ChatAttachmentsPage Component - Page for viewing attachments from a specific chat
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import { useFileOperations } from '../hooks/useFileOperations';
import { generateMockMessages, generateMockFiles } from '../data/mockData';
import FilesHeader from '../components/files/FilesHeader';
import FilesFilterBar from '../components/files/FilesFilterBar';
import FilesGrid from '../components/files/FilesGrid';
import FilesList from '../components/files/FilesList';
import SelectionToolbar from '../components/files/SelectionToolbar';
import MediaViewerModal from '../components/files/MediaViewerModal';
import Button from '../components/shared/Button';
import { FILE_TYPES } from '../utils/constants';

export default function ChatAttachmentsPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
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

  const [chatFiles, setChatFiles] = useState([]);
  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);
  const [mediaViewerIndex, setMediaViewerIndex] = useState(0);

  // Load chat-specific files on mount
  useEffect(() => {
    if (chatId && chats.length > 0 && import.meta.env.VITE_USE_MOCK_DATA !== 'false') {
      const chat = chats.find(c => c.id === chatId);
      if (chat) {
        // Generate mock messages for this chat
        const messages = generateMockMessages(chatId, 100);
        const allFiles = generateMockFiles(messages);
        
        setChatFiles(allFiles);
        setFiles(allFiles);
      }
    }
  }, [chatId, chats.length, setFiles]);

  const handleBack = () => {
    navigate(`/conversation/${chatId}`);
  };

  const handleExport = async () => {
    await exportSelectedImages();
  };

  const handleMediaClick = (file, index) => {
    if (file.type === 'image' || file.type === 'gif' || file.type === 'video' || file.type === 'audio') {
      setMediaViewerIndex(index);
      setMediaViewerOpen(true);
    }
  };

  // Determine view mode based on file type
  const getEffectiveViewMode = () => {
    if (fileTypeFilter === FILE_TYPES.LINK || fileTypeFilter === FILE_TYPES.DOCUMENT) {
      return 'list';
    }
    return viewMode;
  };

  const effectiveViewMode = getEffectiveViewMode();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header and Filter Bar Container */}
      <div className="sticky top-0 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="mr-3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600 dark:text-gray-300">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Chat Attachments
            </h1>
          </div>
          <FilesHeader
            currentFilter={fileTypeFilter}
            onFilterChange={filterByType}
          />
        </div>

        {/* Filter Bar */}
        <FilesFilterBar
          searchQuery={searchQuery}
          onSearchChange={searchFiles}
          viewMode={effectiveViewMode}
          onViewModeChange={setViewMode}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
          hideViewModeToggle={true}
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
        {effectiveViewMode === 'grid' ? (
          <div className="grid grid-cols-5 gap-2">
            {sortedFiles.map((file, index) => (
              <div
                key={file.id}
                onClick={() => handleMediaClick(file, index)}
                onDoubleClick={() => toggleSelection(file.id)}
                className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                  selectedFiles.includes(file.id)
                    ? 'border-whatsapp-green ring-2 ring-whatsapp-green ring-offset-2'
                    : 'border-transparent hover:border-gray-300'
                }`}
              >
                {/* Selection checkbox */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSelection(file.id);
                  }}
                  className="absolute top-1 left-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors bg-white dark:bg-gray-800"
                  style={{
                    borderColor: selectedFiles.includes(file.id) ? '#25D366' : '#ccc',
                    backgroundColor: selectedFiles.includes(file.id) ? '#25D366' : 'white'
                  }}
                >
                  {selectedFiles.includes(file.id) && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </button>
                {file.type === 'image' || file.type === 'gif' ? (
                  <img
                    src={file.url}
                    alt={file.fileName}
                    className="w-full h-24 object-cover"
                  />
                ) : file.type === 'sticker' ? (
                  <img
                    src={file.url}
                    alt={file.fileName}
                    className="w-full h-24 object-contain p-2"
                  />
                ) : file.type === 'video' ? (
                  <div className="w-full h-24 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                ) : file.type === 'audio' ? (
                  <div className="w-full h-24 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                      <path d="M9 18V5l12-2v13"></path>
                      <circle cx="6" cy="18" r="3"></circle>
                      <circle cx="18" cy="16" r="3"></circle>
                    </svg>
                  </div>
                ) : (
                  <div className="w-full h-24 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <FilesList
            files={sortedFiles}
            selectedFiles={selectedFiles}
            onSelect={toggleSelection}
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
    </div>
  );
}

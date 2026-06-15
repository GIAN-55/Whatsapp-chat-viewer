/**
 * ChatAttachmentsPage Component - Page for viewing attachments from a specific chat
 */
import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import { useFileOperations } from '../hooks/useFileOperations';
import { generateMockMessages, generateMockFiles } from '../data/mockData';
import indexedDBService from '../services/storage/indexedDBService';
import FilesHeader from '../components/files/FilesHeader';
import FilesFilterBar from '../components/files/FilesFilterBar';
import FilesGrid from '../components/files/FilesGrid';
import FilesList from '../components/files/FilesList';
import SelectionToolbar from '../components/files/SelectionToolbar';
import MediaViewerModal from '../components/files/MediaViewerModal';
import Button from '../components/shared/Button';
import { ExportMenu } from '../components/export/ExportMenu';
import { FILE_TYPES } from '../utils/constants';

export default function ChatAttachmentsPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { chats } = useChatOperations();
  const {
    fileTypeFilter,
    viewMode,
    sortOrder,
    searchQuery,
    setViewMode,
    setSortOrder,
    searchFiles,
    filterByType
  } = useFileOperations();

  const [chatFiles, setChatFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);
  const [mediaViewerIndex, setMediaViewerIndex] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Listen for sticker animation check events
  useEffect(() => {
    const handleStickerAnimationChecked = (event) => {
      const { messageId, fileName, isAnimated } = event.detail;
      setChatFiles(prevFiles => 
        prevFiles.map(file => {
          // Match by message ID (file.id) and file name
          if (file.id === messageId && file.name === fileName) {
            return { ...file, isAnimated };
          }
          return file;
        })
      );
    };

    window.addEventListener('stickerAnimationChecked', handleStickerAnimationChecked);
    return () => {
      window.removeEventListener('stickerAnimationChecked', handleStickerAnimationChecked);
    };
  }, []);

  // Load chat-specific files on mount
  useEffect(() => {
    const loadFiles = async () => {
      
      if (chatId && chats.length > 0) {
        const chat = chats.find(c => c.id === chatId);
        
        if (chat) {
          const allFiles = [];
          
          // For imported chats, load messages from IndexedDB
          if (chat.isImported) {
            try {
              const messages = await indexedDBService.getMessages(chat.id);
              
              if (messages.length > 0) {
                
                messages.forEach((msg, index) => {
                  // Skip omitted media - these should NOT appear in attachments
                  if (msg.isOmittedMedia) {
                    return;
                  }
                  
                  // Check for media attachments
                  if (msg.hasMedia || msg.attachmentName) {
                    // Determine file type based on message type
                    let fileType = 'document';
                    if (msg.type === 'image') fileType = 'image';
                    else if (msg.type === 'video') fileType = 'video';
                    else if (msg.type === 'audio') fileType = 'audio';
                    else if (msg.type === 'sticker') fileType = 'sticker';
                    else if (msg.type === 'gif') fileType = 'gif';
                    
                    const isAnimated = msg.attachments?.[0]?.isAnimated || false;
                    console.log('ChatAttachmentsPage: File loaded:', msg.attachmentName, 'type:', fileType, 'isAnimated:', isAnimated);
                    
                    allFiles.push({
                      id: msg.id,
                      name: msg.attachmentName || `media_${msg.id}`,
                      type: fileType,
                      isAnimated: isAnimated,
                      size: 0, // Size not available from TXT
                      timestamp: msg.timestamp,
                      chatId: chat.id,
                      chatName: chat.name,
                      sender: msg.sender,
                      url: msg.attachments?.[0]?.url || null, // URL from ZIP if available
                      hasUrl: !!msg.attachments?.[0]?.url // Track if URL is available
                    });
                  }
                  // Also include links as "files"
                  if (msg.hasLinks && msg.links && msg.links.length > 0) {
                    msg.links.forEach((link, linkIndex) => {
                      allFiles.push({
                        id: `${msg.id}-link-${linkIndex}`,
                        name: link,
                        type: 'link',
                        size: 0,
                        timestamp: msg.timestamp,
                        chatId: chat.id,
                        chatName: chat.name,
                        sender: msg.sender,
                        url: link,
                        hasUrl: true
                      });
                    });
                  }
                });
              }
              
            } catch (error) {
              console.error('ChatAttachmentsPage: Error loading messages from IndexedDB:', error);
            }
          } else if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            // Generate mock files for non-imported chats when mock data is enabled
            const messages = generateMockMessages(chatId, 100);
            const mockFiles = generateMockFiles(messages);
            allFiles.push(...mockFiles);
          }
          
          setChatFiles(allFiles);
          setSelectedFiles([]); // Clear selection when loading new files
        }
      }
    };
    
    loadFiles();
    
    // Cleanup when unmounting or changing chat
    return () => {
      setChatFiles([]);
      setSelectedFiles([]);
    };
  }, [chatId, chats]);

  const handleBack = () => {
    navigate(`/conversation/${chatId}`);
  };

  const handleExport = () => {
    if (selectedFiles.length > 0) {
      setShowExportMenu(true);
    }
  };

  const toggleSelection = (fileId) => {
    const file = chatFiles.find(f => f.id === fileId);
    if (!file) {
      setSelectedFiles(prev => 
        prev.includes(fileId) 
          ? prev.filter(id => id !== fileId)
          : [...prev, fileId]
      );
      return;
    }
    
    // Check if selecting a sticker and prevent mixing static/animated
    if (file.type === 'sticker') {
      const selectedObjects = chatFiles.filter(f => selectedFiles.includes(f.id));
      const hasStatic = selectedObjects.some(f => f.type === 'sticker' && !f.isAnimated);
      const hasAnimated = selectedObjects.some(f => f.type === 'sticker' && f.isAnimated);
      
      // If trying to select a static sticker but already have animated selected
      if (!file.isAnimated && hasAnimated) {
        return; // Don't allow selection
      }
      
      // If trying to select an animated sticker but already have static selected
      if (file.isAnimated && hasStatic) {
        return; // Don't allow selection
      }
    }
    
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  // Calculate disabled files (stickers that cannot be selected due to type mismatch)
  const disabledFiles = useMemo(() => {
    const selectedObjects = chatFiles.filter(f => selectedFiles.includes(f.id));
    const hasStatic = selectedObjects.some(f => f.type === 'sticker' && !f.isAnimated);
    const hasAnimated = selectedObjects.some(f => f.type === 'sticker' && f.isAnimated);
    
    if (!hasStatic && !hasAnimated) return [];
    
    return chatFiles
      .filter(f => f.type === 'sticker')
      .filter(f => {
        if (hasStatic && f.isAnimated) return true;
        if (hasAnimated && !f.isAnimated) return true;
        return false;
      })
      .map(f => f.id);
  }, [chatFiles, selectedFiles]);

  const selectAllFiles = () => {
    const allIds = filteredAndSortedFiles.map(f => f.id);
    setSelectedFiles(allIds);
  };

  const clearAllSelection = () => {
    setSelectedFiles([]);
  };

  const handleMediaClick = (file, index) => {
    if (file.type === 'image' || file.type === 'gif' || file.type === 'video' || file.type === 'audio' || file.type === 'sticker') {
      // Find the correct index in the full filtered and sorted files array
      const correctIndex = getFilteredAndSortedFiles().findIndex(f => f.id === file.id);
      setMediaViewerIndex(correctIndex);
      setMediaViewerOpen(true);
    }
  };

  // Local filtering and sorting functions (independent of global store)
  const getFilteredFiles = () => {
    let filtered = [...chatFiles];
    
    // Filter by file type
    if (fileTypeFilter !== FILE_TYPES.ALL) {
      filtered = filtered.filter(file => file.type === fileTypeFilter);
    }
    
    // Filter by search query
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(file => 
        file.name?.toLowerCase().includes(lowerQuery)
      );
    }
    
    return filtered;
  };

  const getSortedFiles = (files) => {
    return files.sort((a, b) => {
      const dateA = new Date(a.timestamp);
      const dateB = new Date(b.timestamp);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
  };

  const getFilteredAndSortedFiles = () => {
    const filtered = getFilteredFiles();
    return getSortedFiles(filtered);
  };

  // Group files by date
  const groupFilesByDate = (files) => {
    const grouped = {};
    files.forEach(file => {
      const date = new Date(file.timestamp).toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(file);
    });
    return grouped;
  };

  const filteredAndSortedFiles = getFilteredAndSortedFiles();
  const groupedFiles = groupFilesByDate(filteredAndSortedFiles);
  const sortedDates = Object.keys(groupedFiles).sort((a, b) => new Date(b) - new Date(a));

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
      {/* Contenedor fijo con todas las barras */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        {/* Barra 1: Header con título y selector de tipo */}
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

        {/* Barra 2: Búsqueda y ordenamiento */}
        <div className="max-w-4xl mx-auto px-4">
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

        {/* Barra 3: Selection Toolbar - solo visible cuando hay selección */}
        {selectedFiles.length > 0 && (
          <div className="max-w-4xl mx-auto px-4">
            <SelectionToolbar
              selectedCount={selectedFiles.length}
              totalCount={filteredAndSortedFiles.length}
              onSelectAll={selectAllFiles}
              onClearSelection={clearAllSelection}
              onExport={handleExport}
            />
          </div>
        )}
      </div>

      {/* Files Display */}
      <div className="max-w-4xl mx-auto px-4 py-4 pt-80">
        {effectiveViewMode === 'grid' ? (
          <>
            {sortedDates.map((date) => (
              <div key={date} className="mb-6">
                {/* Date separator */}
                <div className="flex items-center mb-3">
                  <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
                  <span className="px-4 text-sm font-medium text-gray-600 dark:text-gray-400">
                    {new Date(date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                  <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
                </div>
                
                {/* Files for this date */}
                <div className="grid grid-cols-5 gap-2">
                  {groupedFiles[date].map((file, index) => {
                    const isDisabled = disabledFiles.includes(file.id);
                    return (
                      <div
                        key={file.id}
                        onClick={() => !isDisabled && handleMediaClick(file, index)}
                        onDoubleClick={() => !isDisabled && toggleSelection(file.id)}
                        className={`relative transition-all rounded-lg overflow-hidden border-2 ${
                          isDisabled 
                            ? 'cursor-not-allowed opacity-50' 
                            : 'cursor-pointer hover:border-gray-300'
                        } ${
                          selectedFiles.includes(file.id)
                            ? 'border-whatsapp-green ring-2 ring-whatsapp-green ring-offset-2'
                            : 'border-transparent'
                        }`}
                      >
                        {/* Selection checkbox */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isDisabled) toggleSelection(file.id);
                          }}
                          disabled={isDisabled}
                          className="absolute top-1 left-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors bg-white dark:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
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
                          alt={file.name}
                          className="w-full h-24 object-cover"
                        />
                      ) : file.type === 'sticker' ? (
                        <img
                          src={file.url}
                          alt={file.name}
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
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        ) : (
          <FilesList
            files={filteredAndSortedFiles}
            selectedFiles={selectedFiles}
            onSelect={toggleSelection}
          />
        )}
      </div>

      {/* Media Viewer Modal */}
      <MediaViewerModal
        isOpen={mediaViewerOpen}
        onClose={() => setMediaViewerOpen(false)}
        files={filteredAndSortedFiles}
        initialIndex={mediaViewerIndex}
      />

      {/* Export Menu */}
      <ExportMenu
        isOpen={showExportMenu}
        onClose={() => setShowExportMenu(false)}
        selectedItems={selectedFiles}
        fileObjects={filteredAndSortedFiles.filter(f => selectedFiles.includes(f.id))}
        fileType={fileTypeFilter}
        chatName={chats.find(c => c.id === chatId)?.name || 'Chat'}
      />
    </div>
  );
}

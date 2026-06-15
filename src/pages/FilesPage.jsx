/**
 * FilesPage Component - Page for viewing and managing files
 */
import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import { useFileOperations } from '../hooks/useFileOperations';
import useUIStore from '../store/useUIStore';
import { generateMockFiles, generateMockMessages } from '../data/mockData';
import indexedDBService from '../services/storage/indexedDBService';
import FilesHeader from '../components/files/FilesHeader';
import FilesFilterBar from '../components/files/FilesFilterBar';
import FilesGrid from '../components/files/FilesGrid';
import FilesList from '../components/files/FilesList';
import SelectionToolbar from '../components/files/SelectionToolbar';
import MediaViewerModal from '../components/files/MediaViewerModal';
import BottomNavigation from '../components/shared/BottomNavigation';
import { ExportMenu } from '../components/export/ExportMenu';
import { TABS, FILE_TYPES } from '../utils/constants';
import FileCard from '../components/files/FileCard';
import { cn } from '../utils/cn';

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
    toggleSelection: hookToggleSelection,
    selectAllFiles,
    clearAllSelection,
    exportSelectedImages,
    setFiles
  } = useFileOperations();

  // Listen for sticker animation check events
  useEffect(() => {
    const handleStickerAnimationChecked = (event) => {
      const { messageId, fileName, isAnimated } = event.detail;
      setFiles(prevFiles => {
        if (!Array.isArray(prevFiles)) return prevFiles;
        return prevFiles.map(file => {
          // Match by message ID (file.id) and file name
          if (file.id === messageId && file.name === fileName) {
            return { ...file, isAnimated };
          }
          return file;
        });
      });
    };

    window.addEventListener('stickerAnimationChecked', handleStickerAnimationChecked);
    return () => {
      window.removeEventListener('stickerAnimationChecked', handleStickerAnimationChecked);
    };
  }, [setFiles]);

  // Load files from imported chats on mount
  useEffect(() => {
    const loadFiles = async () => {
      const allFiles = [];
      
      
      if (chats.length > 0) {
        for (const chat of chats) {
          
          // For imported chats, load messages from IndexedDB
          if (chat.isImported) {
            try {
              const messages = await indexedDBService.getMessages(chat.id, { limit: 10000 });
              
              messages.forEach((msg, index) => {
                if (index < 5) {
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
                  
                  // Validate timestamp
                  let validTimestamp = msg.timestamp;
                  if (!validTimestamp || isNaN(new Date(validTimestamp).getTime())) {
                    validTimestamp = new Date().toISOString();
                  }
                  
                  allFiles.push({
                    id: msg.id,
                    name: msg.attachmentName || `media_${msg.id}`,
                    type: fileType,
                    isAnimated: msg.attachments?.[0]?.isAnimated || false,
                    size: 0, // Size not available from TXT
                    timestamp: validTimestamp,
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
            } catch (error) {
              console.error('FilesPage: Error loading messages from IndexedDB:', error);
            }
          } else if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            // Generate mock files for non-imported chats when mock data is enabled
            const messages = generateMockMessages(chat.id, 100);
            const chatFiles = generateMockFiles(messages);
            allFiles.push(...chatFiles);
          }
        }
      }
      
      setFiles(allFiles);
      setTab(TABS.FILES);
    };
    
    loadFiles();
    
    // Clear selection when unmounting
    return () => {
      clearAllSelection();
    };
  }, [chats]);

  const handleExport = () => {
    if (selectedFiles.length > 0) {
      setShowExportMenu(true);
    }
  };

  const toggleSelection = (fileId) => {
    const file = files.find(f => f.id === fileId);
    if (!file) {
      hookToggleSelection(fileId);
      return;
    }
    
    // Check if selecting a sticker and prevent mixing static/animated
    if (file.type === 'sticker') {
      const selectedObjects = files.filter(f => selectedFiles.includes(f.id));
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
    
    hookToggleSelection(fileId);
  };

  // Calculate disabled files (stickers that cannot be selected due to type mismatch)
  const disabledFiles = useMemo(() => {
    const selectedObjects = files.filter(f => selectedFiles.includes(f.id));
    const hasStatic = selectedObjects.some(f => f.type === 'sticker' && !f.isAnimated);
    const hasAnimated = selectedObjects.some(f => f.type === 'sticker' && f.isAnimated);
    
    if (!hasStatic && !hasAnimated) return [];
    
    return files
      .filter(f => f.type === 'sticker')
      .filter(f => {
        if (hasStatic && f.isAnimated) return true;
        if (hasAnimated && !f.isAnimated) return true;
        return false;
      })
      .map(f => f.id);
  }, [files, selectedFiles]);

  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);
  const [mediaViewerIndex, setMediaViewerIndex] = useState(0);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [chatFilter, setChatFilter] = useState('all');
  const [senderFilter, setSenderFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleMediaClick = (file, index) => {
    if (file.type === 'image' || file.type === 'gif' || file.type === 'video' || file.type === 'audio' || file.type === 'sticker') {
      // Find the correct index in the sortedFilteredFiles array
      const correctIndex = sortedFilteredFiles.findIndex(f => f.id === file.id);
      setMediaViewerIndex(correctIndex);
      setMediaViewerOpen(true);
    }
  };

  // Group files by date and sort within each group
  const groupFilesByDate = (files, sortOrder) => {
    const grouped = {};
    files.forEach(file => {
      const date = new Date(file.timestamp).toDateString();
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(file);
    });

    // Sort files within each date group by time (not date, since they're already grouped by date)
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => {
        const timeA = new Date(a.timestamp);
        const timeB = new Date(b.timestamp);
        return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
      });
    });

    return grouped;
  };

  // Apply filters (chat, sender, date) - file type is already filtered in sortedFiles
  const filteredFiles = sortedFiles.filter(file => {
    if (chatFilter !== 'all' && file.chatId !== chatFilter) return false;
    if (senderFilter !== 'all' && file.sender !== senderFilter) return false;
    if (dateFilter) {
      const fileDate = new Date(file.timestamp);
      if (isNaN(fileDate.getTime())) return false; // Skip invalid dates
      const fileDateISO = fileDate.toISOString().split('T')[0];
      if (fileDateISO !== dateFilter) return false;
    }
    return true;
  });

  // Apply sorting based on sortOrder - order by date only (not time)
  const sortedFilteredFiles = [...filteredFiles].sort((a, b) => {
    const dateA = new Date(a.timestamp).toDateString();
    const dateB = new Date(b.timestamp).toDateString();
    const dateComparison = sortOrder === 'asc' 
      ? new Date(dateA) - new Date(dateB) 
      : new Date(dateB) - new Date(dateA);
    
    // If same date, sort by time to maintain order within the same day
    if (dateComparison === 0) {
      const timeA = new Date(a.timestamp);
      const timeB = new Date(b.timestamp);
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    }
    
    return dateComparison;
  });

  const groupedFiles = groupFilesByDate(sortedFilteredFiles, sortOrder);
  const sortedDates = Object.keys(groupedFiles).sort((a, b) => {
    return sortOrder === 'asc' ? new Date(a) - new Date(b) : new Date(b) - new Date(a);
  });

  // Get unique values for filters
  const uniqueChats = [...new Set(sortedFiles.map(f => f.chatId))];
  const uniqueSenders = [...new Set(sortedFiles.map(f => f.sender).filter(Boolean))];
  const uniqueDates = [...new Set(sortedFiles.map(f => new Date(f.timestamp).toDateString()))];
  const oldestDate = uniqueDates.length > 0 ? uniqueDates.sort((a, b) => new Date(a) - new Date(b))[0] : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16">
      {/* Contenedor fijo con todas las barras */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        {/* Barra 1: Header con título y selector de tipo */}
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-3 mb-4">
            <img src="/logo.jpg" alt="Logo" className="w-8 h-8 rounded" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Files
            </h1>
          </div>
          <FilesHeader
            currentFilter={fileTypeFilter}
            onFilterChange={filterByType}
          />
        </div>

        {/* Barra 2: Búsqueda y botones */}
        <div className="max-w-4xl mx-auto px-4">
          <FilesFilterBar
            searchQuery={searchQuery}
            onSearchChange={searchFiles}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortOrder={sortOrder}
            onSortOrderChange={setSortOrder}
            onFilterToggle={() => setShowFilters(!showFilters)}
            showFilters={showFilters}
          />
        </div>

        {/* Barra 3: Filtros adicionales - Collapsible */}
        {showFilters && (
          <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap gap-3">
            {/* Chat Filter */}
            <select
              value={chatFilter}
              onChange={(e) => setChatFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All chats</option>
              {uniqueChats.map(chatId => {
                const chat = chats.find(c => c.id === chatId);
                return (
                  <option key={chatId} value={chatId}>
                    {chat?.name || chatId}
                  </option>
                );
              })}
            </select>

            {/* Sender Filter */}
            <select
              value={senderFilter}
              onChange={(e) => setSenderFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            >
              <option value="all">All senders</option>
              {uniqueSenders.map(sender => (
                <option key={sender} value={sender}>
                  {sender}
                </option>
              ))}
            </select>

            {/* Date Filter - DD-MM-YYYY */}
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
            />

            {/* Select Oldest Date Button */}
            {oldestDate && (
              <button
                onClick={() => setDateFilter(new Date(oldestDate).toISOString().split('T')[0])}
                className="px-3 py-2 bg-whatsapp-green hover:bg-green-600 text-white rounded-lg text-sm transition-colors"
              >
                First date: {new Date(oldestDate).toLocaleDateString('en-US')}
              </button>
            )}

            {/* Clear Filters Button */}
            {(chatFilter !== 'all' || senderFilter !== 'all' || dateFilter) && (
              <button
                onClick={() => {
                  setChatFilter('all');
                  setSenderFilter('all');
                  setDateFilter('');
                }}
                className="px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg text-sm hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Barra 5: Selection Toolbar - solo visible cuando hay selección */}
        {selectedFiles.length > 0 && (
          <div className="max-w-4xl mx-auto px-4">
            <SelectionToolbar
              selectedCount={selectedFiles.length}
              totalCount={sortedFilteredFiles.length}
              onSelectAll={selectAllFiles}
              onClearSelection={clearAllSelection}
              onExport={handleExport}
            />
          </div>
        )}
      </div>

      {/* Files Display */}
      <div className="max-w-4xl mx-auto px-4 py-4 pt-80">
        {viewMode === 'grid' ? (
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
                <div className="grid grid-cols-5 gap-4">
                  {groupedFiles[date].map((file, index) => (
                    <FileCard
                      key={file.id}
                      file={file}
                      isSelected={selectedFiles.includes(file.id)}
                      onSelect={toggleSelection}
                      onMediaClick={() => handleMediaClick(file, index)}
                      viewMode="grid"
                      disabled={disabledFiles.includes(file.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          <FilesList
            files={sortedFilteredFiles}
            selectedFiles={selectedFiles}
            onSelect={toggleSelection}
            onMediaClick={handleMediaClick}
            disabledFiles={disabledFiles}
          />
        )}
      </div>

      {/* Media Viewer Modal */}
      <MediaViewerModal
        isOpen={mediaViewerOpen}
        onClose={() => setMediaViewerOpen(false)}
        files={sortedFilteredFiles}
        initialIndex={mediaViewerIndex}
      />

      {/* Export Menu */}
      <ExportMenu
        isOpen={showExportMenu}
        onClose={() => setShowExportMenu(false)}
        selectedItems={selectedFiles}
        fileType={fileTypeFilter}
        chatName="Files"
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

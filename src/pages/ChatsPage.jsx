/**
 * ChatsPage Component - Main page for viewing and managing chats
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import useUIStore from '../store/useUIStore';
import useImportStore from '../store/useImportStore';
import { generateMockChats } from '../data/mockData';
import ChatList from '../components/chat/ChatList';
import ChatSearchBar from '../components/chat/ChatSearchBar';
import AddChatButton from '../components/chat/AddChatButton';
import BottomNavigation from '../components/shared/BottomNavigation';
import Modal from '../components/shared/Modal';
import Input from '../components/shared/Input';
import Button from '../components/shared/Button';
import { ImportModal } from '../components/import/ImportModal';
import { ImportProgress } from '../components/import/ImportProgress';
import ChatSettingsModal from '../components/chat/ChatSettingsModal';
import { TABS } from '../utils/constants';
import { importChat } from '../services/import/importService';
import indexedDBService from '../services/storage/indexedDBService';
import ImportedChat from '../models/ImportedChat';
import { PLACEHOLDER_AVATAR } from '../utils/constants';
import { createFileIndex } from '../services/indexing/fileIndexer';
import { saveImportedChats, loadImportedChats } from '../services/persistence/localStorageService';

export default function ChatsPage() {
  const navigate = useNavigate();
  const { currentTab, setTab, openModal, closeModal, modalStates } = useUIStore();
  const {
    chats,
    selectedChatId,
    searchQuery,
    sortedChats,
    selectChat,
    searchChats,
    createChat,
    setChats
  } = useChatOperations();
  
  const { removeImportedChat } = useImportStore();
  
  const [showImportModal, setShowImportModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [chatToRename, setChatToRename] = useState(null);
  const [newChatName, setNewChatName] = useState('');
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [chatToUpdate, setChatToUpdate] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [chatToSettings, setChatToSettings] = useState(null);
  const [importParticipants, setImportParticipants] = useState([]);
  const { 
    importState, 
    importProgress, 
    setImportState, 
    setImportProgress, 
    resetImport,
    addImportedChat 
  } = useImportStore();

  // Load mock data on mount and set current tab
  useEffect(() => {
    setTab(TABS.CHATS);
    
    // Load imported chats from localStorage first
    const savedChats = loadImportedChats();
    if (savedChats.length > 0) {
      // Reconstruct ImportedChat instances from metadata
      const reconstructedChats = savedChats.map(metadata => 
        ImportedChat.fromMetadata(metadata)
      );
      setChats(reconstructedChats);
    } else if (import.meta.env.VITE_USE_MOCK_DATA === 'true' && chats.length === 0) {
      // Only load mock data if enabled and no imported chats exist
      const mockChats = generateMockChats();
      setChats(mockChats);
    }
  }, []);

  // Save imported chats to localStorage when they change
  useEffect(() => {
    const importedChats = chats.filter(chat => chat.isImported);
    if (importedChats.length > 0) {
      saveImportedChats(importedChats);
    }
  }, [chats]);

  const handleChatSelect = (chatId) => {
    selectChat(chatId);
    navigate(`/conversation/${chatId}`);
  };

  const handleAddChat = () => {
    setImportParticipants([]);
    setShowImportModal(true);
  };

  const handleRename = (chat) => {
    setChatToRename(chat);
    setNewChatName(chat.name);
    setShowRenameModal(true);
  };

  const handleSaveRename = () => {
    if (!chatToRename || !newChatName.trim()) return;

    const updatedChats = chats.map(chat =>
      chat.id === chatToRename.id
        ? { ...chat, name: newChatName.trim() }
        : chat
    );
    setChats(updatedChats);
    setShowRenameModal(false);
    setChatToRename(null);
    setNewChatName('');
  };

  const handleDelete = async (chat) => {
    if (confirm(`Are you sure you want to delete "${chat.name}"?`)) {
      // Delete messages from IndexedDB
      await indexedDBService.deleteMessages(chat.id);
      
      // Delete chat metadata from IndexedDB
      await indexedDBService.deleteChatMetadata(chat.id);
      
      // Remove from chats array
      const updatedChats = chats.filter(c => c.id !== chat.id);
      setChats(updatedChats);
      
      // Remove from localStorage
      const savedChats = loadImportedChats();
      const updatedSavedChats = savedChats.filter(c => c.id !== chat.id);
      saveImportedChats(updatedSavedChats);
      
      // Remove from import store
      removeImportedChat(chat.id);
    }
  };

  const handleUpdate = (chat) => {
    setChatToUpdate(chat);
    setImportParticipants(chat.participants || []);
    setShowUpdateModal(true);
  };

  const handleSettings = (chat) => {
    setChatToSettings(chat);
    setShowSettingsModal(true);
  };

  const handleSaveSettings = async (settings) => {
    if (!chatToSettings) return;


    // Update the chat with new settings
    const updatedChat = new ImportedChat({
      ...chatToSettings,
      isGroup: settings.isGroup,
      mainSender: settings.mainSender,
      excludedParticipants: settings.excludedParticipants,
      chatName: settings.chatName,
      name: settings.chatName // Update display name too
    });


    // Replace in chats array
    const updatedChats = chats.map(chat =>
      chat.id === chatToSettings.id ? updatedChat : chat
    );
    setChats(updatedChats);

    // Save to IndexedDB
    await indexedDBService.saveChatMetadata(updatedChat.toMetadata());

    // Save to localStorage
    const savedChats = loadImportedChats();
    const updatedSavedChats = savedChats.map(metadata =>
      metadata.id === chatToSettings.id ? updatedChat.toMetadata() : metadata
    );
    saveImportedChats(updatedSavedChats);

    // Reload messages from IndexedDB and apply settings
    const messages = await indexedDBService.getMessages(chatToSettings.id);
    
    // Apply settings to messages
    const processedMessages = messages.map(msg => {
      // Update isSent based ONLY on mainSender from settings
      const isSent = msg.sender === settings.mainSender;
      
      // Remove invalid blob URLs but keep blobData for recreation
      const cleanedAttachments = msg.attachments?.map(att => ({
        ...att,
        url: null // Remove old blob URL, will be recreated on load
      })) || [];
      
      return {
        ...msg,
        isSent: isSent,
        attachments: cleanedAttachments
      };
    });
    
    
    // Filter messages based on excluded participants
    const filteredMessages = processedMessages.filter(msg => {
      if (settings.excludedParticipants && settings.excludedParticipants.includes(msg.sender)) {
        return false;
      }
      return true;
    });


    // Update messages in IndexedDB with processed set
    await indexedDBService.saveMessages(chatToSettings.id, filteredMessages);


    // Reload page to apply changes in conversation view
    window.location.reload();

    setShowSettingsModal(false);
    setChatToSettings(null);
  };

  const handleUpdateChat = async (file, options, cancel = false) => {
    if (cancel) {
      setIsImporting(false);
      setShowUpdateModal(false);
      resetImport();
      setChatToUpdate(null);
      return;
    }

    if (!file || !chatToUpdate) return;

    setIsImporting(true);
    setImportState('importing');
    setImportProgress({ stage: 'reading', percentage: 0, message: 'Starting update...' });

    try {
      const result = await importChat(file, {
        ...options,
        chatName: chatToUpdate.chatName || chatToUpdate.name, // Use saved chat name
        mainSender: chatToUpdate.mainSender,
        excludedParticipants: chatToUpdate.excludedParticipants,
        isGroup: chatToUpdate.isGroup,
        onProgress: (progress) => {
          setImportProgress(progress);
        }
      });

      // Create file index for the imported chat
      const fileIndex = createFileIndex(result.messages);
      
      // Create ImportedChat instance with existing ID and preserved settings
      const updatedChat = new ImportedChat({
        id: chatToUpdate.id, // Keep existing ID
        name: chatToUpdate.name, // Keep existing display name
        avatar: chatToUpdate.avatar,
        isGroup: chatToUpdate.isGroup, // Use saved setting
        messageCount: result.messageCount,
        fileCount: result.fileCount,
        lastMessage: result.messages[result.messages.length - 1],
        createdAt: chatToUpdate.createdAt, // Keep original creation date
        themeColor: chatToUpdate.themeColor,
        isInverted: chatToUpdate.isInverted,
        sourceType: result.sourceType,
        sourceFile: result.sourceFile,
        importDate: new Date().toISOString(), // Update import date
        dateRange: result.dateRange,
        participants: result.participants,
        mediaStats: result.mediaStats,
        messages: result.messages,
        hasMedia: result.fileCount > 0,
        fileIndex: fileIndex,
        mainSender: chatToUpdate.mainSender, // Preserve settings
        excludedParticipants: chatToUpdate.excludedParticipants,
        chatName: chatToUpdate.chatName || chatToUpdate.name
      });

      // Replace the existing chat in the chats array
      const updatedChats = chats.map(chat =>
        chat.id === chatToUpdate.id ? updatedChat : chat
      );
      setChats(updatedChats);
      
      // Save messages to IndexedDB (this already deletes old messages)
      await indexedDBService.saveMessages(chatToUpdate.id, result.messages);
      
      // Save chat metadata to IndexedDB
      await indexedDBService.saveChatMetadata(updatedChat.toMetadata());
      
      // Update import store metadata
      addImportedChat(updatedChat.toMetadata());

      setImportState('completed');
      setImportProgress({ stage: 'complete', percentage: 100, message: 'Update complete' });
      
      // Close modal after a short delay
      setTimeout(() => {
        setShowUpdateModal(false);
        setIsImporting(false);
        resetImport();
        setChatToUpdate(null);
      }, 1500);
    } catch (error) {
      setImportState('error');
      setImportProgress({ stage: 'error', percentage: 0, message: 'Update failed' });
      console.error('Update error:', error);
    }
  };

  const handleImportChat = async (file, options, cancel = false) => {
    if (cancel) {
      setIsImporting(false);
      setShowImportModal(false);
      resetImport();
      return;
    }

    if (!file) return;

    setIsImporting(true);
    setImportState('importing');
    setImportProgress({ stage: 'reading', percentage: 0, message: 'Starting import...' });

    try {
      // Check total message count before importing
      const MAX_TOTAL_MESSAGES = 500000;
      const currentTotalMessages = await indexedDBService.getTotalMessageCount();
      
      if (currentTotalMessages >= MAX_TOTAL_MESSAGES) {
        setImportState('error');
        setImportProgress({ 
          stage: 'error', 
          percentage: 0, 
          message: `Message limit reached. You have ${currentTotalMessages.toLocaleString()} messages. Please delete some chats before importing more.` 
        });
        setIsImporting(false);
        return;
      }

      const result = await importChat(file, {
        ...options,
        onProgress: (progress) => {
          setImportProgress(progress);
        }
      });

      // Create file index for the imported chat
      const fileIndex = createFileIndex(result.messages);
      
      
      // Apply settings to messages
      const { mainSender, excludedParticipants } = options;
      let processedMessages = result.messages;
      
      if (mainSender || (excludedParticipants && excludedParticipants.length > 0)) {
        processedMessages = result.messages.map(msg => {
          // Update isSent based on mainSender
          const isSent = mainSender ? msg.sender === mainSender : msg.isSent;
          
          return {
            ...msg,
            isSent: isSent
          };
        });
        
        // Filter out excluded participants
        if (excludedParticipants && excludedParticipants.length > 0) {
          processedMessages = processedMessages.filter(msg => {
            return !excludedParticipants.includes(msg.sender);
          });
        }
        
      }
      
      // Create ImportedChat instance (without messages - they go to IndexedDB)
      const importedChat = new ImportedChat({
        id: result.id,
        name: result.name,
        avatar: null, // Use default User icon instead of placeholder
        isGroup: result.isGroup,
        messageCount: processedMessages.length,
        fileCount: result.fileCount,
        lastMessage: processedMessages[processedMessages.length - 1],
        createdAt: new Date(processedMessages[0]?.timestamp || Date.now()),
        themeColor: '#dcf8c6',
        isInverted: false,
        sourceType: result.sourceType,
        sourceFile: result.sourceFile,
        importDate: result.importDate,
        dateRange: result.dateRange,
        participants: result.participants,
        mediaStats: result.mediaStats,
        messages: processedMessages,
        hasMedia: result.fileCount > 0,
        fileIndex: fileIndex,
        mainSender: mainSender || null,
        excludedParticipants: excludedParticipants || [],
        chatName: result.name
      });


      // Save messages to IndexedDB
      await indexedDBService.saveMessages(result.id, processedMessages);
      
      // Save chat metadata to IndexedDB
      await indexedDBService.saveChatMetadata(importedChat.toMetadata());

      // Add to chats
      setChats([...chats, importedChat]);
      
      // Add to import store metadata (without messages)
      addImportedChat(importedChat.toMetadata());

      setImportState('completed');
      setImportProgress({ stage: 'complete', percentage: 100, message: 'Import complete' });
      
      // Close modal after a short delay
      setTimeout(() => {
        setShowImportModal(false);
        setIsImporting(false);
        resetImport();
      }, 1500);
    } catch (error) {
      setImportState('error');
      setImportProgress({ stage: 'error', percentage: 0, message: 'Import failed' });
      console.error('Import error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <img src="/logo.jpg" alt="Logo" className="w-8 h-8 rounded" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Chats
              </h1>
            </div>
            <AddChatButton onClick={handleAddChat} />
          </div>
          <ChatSearchBar
            value={searchQuery}
            onChange={searchChats}
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        <ChatList
          chats={sortedChats}
          selectedChatId={selectedChatId}
          onChatSelect={handleChatSelect}
          onRename={handleRename}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
          onSettings={handleSettings}
        />
      </div>


      {/* Bottom Navigation */}
      <BottomNavigation
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === TABS.FILES) {
            navigate('/files');
          } else if (tab === TABS.SETTINGS) {
            navigate('/settings');
          }
        }}
      />

      {/* Import Modal */}
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImportChat}
        isImporting={isImporting}
        participants={importParticipants}
      />

      {/* Update Modal */}
      <ImportModal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        onImport={handleUpdateChat}
        isImporting={isImporting}
        isUpdate={true}
        chatName={chatToUpdate?.name}
        participants={importParticipants}
        initialMainSender={chatToUpdate?.mainSender}
        initialExcludedParticipants={chatToUpdate?.excludedParticipants}
      />

      {/* Settings Modal */}
      <ChatSettingsModal
        chat={chatToSettings}
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onSave={handleSaveSettings}
      />

      {/* Rename Modal */}
      <Modal
        isOpen={showRenameModal}
        onClose={() => setShowRenameModal(false)}
        title="Rename Chat"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chat Name
            </label>
            <Input
              type="text"
              value={newChatName}
              onChange={(e) => setNewChatName(e.target.value)}
              placeholder="Enter new chat name"
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowRenameModal(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveRename}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

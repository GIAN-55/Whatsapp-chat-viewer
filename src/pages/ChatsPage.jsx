/**
 * ChatsPage Component - Main page for viewing and managing chats
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatOperations } from '../hooks/useChatOperations';
import useUIStore from '../store/useUIStore';
import { generateMockChats } from '../data/mockData';
import ChatList from '../components/chat/ChatList';
import ChatSearchBar from '../components/chat/ChatSearchBar';
import AddChatButton from '../components/chat/AddChatButton';
import BottomNavigation from '../components/shared/BottomNavigation';
import Modal from '../components/shared/Modal';
import Input from '../components/shared/Input';
import Button from '../components/shared/Button';
import { TABS } from '../utils/constants';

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

  // Load mock data on mount and set current tab
  useEffect(() => {
    setTab(TABS.CHATS);
    if (chats.length === 0 && import.meta.env.VITE_USE_MOCK_DATA !== 'false') {
      const mockChats = generateMockChats();
      setChats(mockChats);
    }
  }, [chats.length]);

  const handleChatSelect = (chatId) => {
    selectChat(chatId);
    navigate(`/conversation/${chatId}`);
  };

  const handleAddChat = () => {
    openModal('addChat');
  };

  const handleCreateChat = (e) => {
    e.preventDefault();
    const form = e.target;
    const chatName = form.chatName.value;
    
    if (chatName) {
      createChat({
        name: chatName,
        avatar: null,
        isGroup: false
      });
      closeModal('addChat');
      form.reset();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-16">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Chats
            </h1>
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
        />
      </div>

      {/* Add Chat Modal */}
      <Modal
        isOpen={modalStates.addChat}
        onClose={() => closeModal('addChat')}
        title="Add New Chat"
      >
        <form onSubmit={handleCreateChat}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Chat Name
              </label>
              <Input
                name="chatName"
                type="text"
                placeholder="Enter chat name"
                required
              />
            </div>
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => closeModal('addChat')}
              >
                Cancel
              </Button>
              <Button type="submit">
                Create Chat
              </Button>
            </div>
          </div>
        </form>
      </Modal>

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
    </div>
  );
}

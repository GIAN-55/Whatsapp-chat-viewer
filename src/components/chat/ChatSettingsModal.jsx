/**
 * ChatSettingsModal Component - Modal for configuring imported chat settings
 */
import { useState, useEffect } from 'react';
import Modal from '../shared/Modal';
import Button from '../shared/Button';
import Input from '../shared/Input';

export function ChatSettingsModal({ chat, isOpen, onClose, onSave }) {
  const [isGroup, setIsGroup] = useState(chat?.isGroup || false);
  const [mainSender, setMainSender] = useState(chat?.mainSender || '');
  const [excludedParticipants, setExcludedParticipants] = useState(chat?.excludedParticipants || []);
  const [chatName, setChatName] = useState(chat?.name || '');
  const [selectedExcluded, setSelectedExcluded] = useState(new Set());

  useEffect(() => {
    if (chat) {
      setIsGroup(chat.isGroup || false);
      setMainSender(chat.mainSender || '');
      setExcludedParticipants(chat.excludedParticipants || []);
      setChatName(chat.name || '');
      setSelectedExcluded(new Set(chat.excludedParticipants || []));
    }
  }, [chat]);

  const handleToggleExcluded = (participant) => {
    const newSelected = new Set(selectedExcluded);
    if (newSelected.has(participant)) {
      newSelected.delete(participant);
    } else {
      newSelected.add(participant);
    }
    setSelectedExcluded(newSelected);
  };

  const handleSave = () => {
    const settings = {
      isGroup,
      mainSender,
      excludedParticipants: Array.from(selectedExcluded),
      chatName
    };
    onSave(settings);
    onClose();
  };

  const participants = chat?.participants || [];
  
  // Ensure participants is always an array
  const safeParticipants = Array.isArray(participants) ? participants : [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Chat Settings">
      <div className="space-y-6">
        {/* Chat Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Chat Name
          </label>
          <Input
            value={chatName}
            onChange={(e) => setChatName(e.target.value)}
            placeholder="Enter chat name"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            This name will be used for parsing and display
          </p>
        </div>

        {/* Group/Individual Toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Chat Type
          </label>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                checked={!isGroup}
                onChange={() => setIsGroup(false)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Individual</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                checked={isGroup}
                onChange={() => setIsGroup(true)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Group</span>
            </label>
          </div>
        </div>

        {/* Main Sender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Main Sender
          </label>
          <select
            value={mainSender}
            onChange={(e) => setMainSender(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Select main sender...</option>
            {safeParticipants.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            The primary sender for this chat (you in individual chats)
          </p>
        </div>

        {/* Excluded Participants */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Excluded Participants (System Notifications)
          </label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            {safeParticipants.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">No participants detected</p>
            ) : (
              safeParticipants.map((participant) => (
                <label key={participant} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedExcluded.has(participant)}
                    onChange={() => handleToggleExcluded(participant)}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{participant}</span>
                </label>
              ))
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Select participants that are system notifications, not real people
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Settings
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ChatSettingsModal;

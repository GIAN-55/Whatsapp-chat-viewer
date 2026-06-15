/**
 * Import Modal Component - UI for importing WhatsApp chats
 * Supports TXT and ZIP file imports with optional date filtering
 */
import { useState, useRef, useEffect } from 'react';
import { Upload, X, Calendar, FileText, Archive } from 'lucide-react';
import Modal from '../shared/Modal';
import Button from '../shared/Button';
import Input from '../shared/Input';
import LoadingSpinner from '../shared/LoadingSpinner';
import { validateFile, detectFileType, importTxtFile } from '../../services/import/importService';
import { cn } from '../../utils/cn';

export function ImportModal({ isOpen, onClose, onImport, isImporting, isUpdate = false, chatName: initialChatName = '', participants = [], initialMainSender = '', initialExcludedParticipants = [] }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [chatName, setChatName] = useState(initialChatName);
  const [chatNameError, setChatNameError] = useState(null);
  const [isGroup, setIsGroup] = useState(false);
  const [useDateFilter, setUseDateFilter] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [mainSender, setMainSender] = useState(initialMainSender);
  const [excludedParticipants, setExcludedParticipants] = useState(new Set(initialExcludedParticipants));
  const [parsedParticipants, setParsedParticipants] = useState(participants);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef(null);

  // Update chat name when initialChatName changes (for update mode)
  useEffect(() => {
    if (isUpdate && initialChatName) {
      setChatName(initialChatName);
    }
  }, [isUpdate, initialChatName]);

  // Update settings when initial values change (for update mode)
  useEffect(() => {
    if (isUpdate) {
      if (mainSender !== initialMainSender) {
        setMainSender(initialMainSender);
      }
      // Convert array to Set and compare
      const newExcludedSet = new Set(initialExcludedParticipants);
      const currentExcludedArray = Array.from(excludedParticipants);
      const hasChanged = 
        currentExcludedArray.length !== newExcludedSet.size ||
        !currentExcludedArray.every(item => newExcludedSet.has(item));
      
      if (hasChanged) {
        setExcludedParticipants(newExcludedSet);
      }
    }
  }, [isUpdate, initialMainSender, initialExcludedParticipants]);

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      setFileError(validation.error);
      setSelectedFile(null);
      setParsedParticipants([]);
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    
    // Parse file to extract participants for settings UI
    try {
      setIsParsing(true);
      const fileType = detectFileType(file);
      
      if (fileType === 'txt') {
        const content = await file.text();
        const { parseTxtFile } = await import('../../services/import/txtParser.js');
        const parsed = parseTxtFile(content);
        setParsedParticipants(parsed.participants || []);
        
        // Auto-select chat name if not set
        if (!chatName && parsed.chatName) {
          setChatName(parsed.chatName);
        }
      } else if (fileType === 'zip') {
        // For ZIP files, we'll need to parse it too
        // For now, just set empty participants
        setParsedParticipants([]);
      }
    } catch (error) {
      console.error('Error parsing file for participants:', error);
      setParsedParticipants([]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const file = event.dataTransfer.files[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.valid) {
      setFileError(validation.error);
      setSelectedFile(null);
      setParsedParticipants([]);
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    
    // Parse file to extract participants for settings UI
    try {
      setIsParsing(true);
      const fileType = detectFileType(file);
      
      if (fileType === 'txt') {
        const content = await file.text();
        const { parseTxtFile } = await import('../../services/import/txtParser.js');
        const parsed = parseTxtFile(content);
        setParsedParticipants(parsed.participants || []);
        
        // Auto-select chat name if not set
        if (!chatName && parsed.chatName) {
          setChatName(parsed.chatName);
        }
      } else if (fileType === 'zip') {
        setParsedParticipants([]);
      }
    } catch (error) {
      console.error('Error parsing file for participants:', error);
      setParsedParticipants([]);
    } finally {
      setIsParsing(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError(null);
    setParsedParticipants([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImport = () => {
    if (!selectedFile) return;
    
    // Validate chat name (only for new imports, not updates)
    if (!isUpdate && !chatName.trim()) {
      setChatNameError('Chat name is required');
      return;
    }
    
    setChatNameError(null);

    const options = {
      chatName: chatName.trim(),
      isGroup: isGroup,
      mainSender: mainSender,
      excludedParticipants: Array.from(excludedParticipants)
    };
    if (useDateFilter) {
      if (startDate) options.startDate = new Date(startDate);
      if (endDate) options.endDate = new Date(endDate);
    }

    onImport(selectedFile, options);
  };

  const handleToggleExcluded = (participant) => {
    const newSelected = new Set(excludedParticipants);
    if (newSelected.has(participant)) {
      newSelected.delete(participant);
    } else {
      newSelected.add(participant);
    }
    setExcludedParticipants(newSelected);
  };

  const handleCancel = () => {
    if (isImporting) {
      // Signal cancellation to parent
      onImport(null, null, true);
    } else {
      onClose();
    }
  };

  const getFileIcon = () => {
    if (!selectedFile) return <Upload className="w-8 h-8" />;
    
    try {
      const type = detectFileType(selectedFile);
      return type === 'zip' 
        ? <Archive className="w-8 h-8" />
        : <FileText className="w-8 h-8" />;
    } catch {
      return <Upload className="w-8 h-8" />;
    }
  };

  const isFormValid = selectedFile && !fileError && (isUpdate || chatName.trim());
  const canSubmit = isFormValid && !isImporting;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isImporting ? undefined : onClose}
      title={isUpdate ? "Update Chat" : "Import WhatsApp Chat"}
      className="max-w-md"
    >
      <div className="space-y-4 relative">
        {isImporting && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-900/50 z-10 rounded-lg">
            <div className="flex flex-col items-center space-y-2">
              <LoadingSpinner size="lg" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Processing...
              </p>
            </div>
          </div>
        )}
        {/* File Upload Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
            "border-gray-300 dark:border-gray-600",
            "hover:border-gray-400 dark:hover:border-gray-500",
            fileError ? "border-red-300 dark:border-red-600" : "",
            selectedFile ? "bg-gray-50 dark:bg-gray-700/50" : ""
          )}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.zip"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isImporting}
            id="file-input"
          />
          
          {!selectedFile ? (
            <label
              htmlFor="file-input"
              className="cursor-pointer block"
            >
              <div className="flex flex-col items-center space-y-2">
                <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Drop your WhatsApp export file here
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Supports .txt and .zip files
                </p>
                <Button type="button" variant="outline" size="sm" disabled={isImporting}>
                  Browse Files
                </Button>
              </div>
            </label>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-gray-500 dark:text-gray-400">
                  {getFileIcon()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              {!isImporting && (
                <button
                  onClick={handleRemoveFile}
                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* File Error */}
        {fileError && (
          <p className="text-sm text-red-600 dark:text-red-400">
            {fileError}
          </p>
        )}

        {/* Chat Name Input */}
        {!isImporting && !isUpdate && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Chat Name <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={chatName}
              onChange={(e) => {
                setChatName(e.target.value);
                if (chatNameError) setChatNameError(null);
              }}
              placeholder="Enter a name for this chat"
              className={cn(
                chatNameError ? "border-red-300 dark:border-red-600" : ""
              )}
              disabled={isImporting}
            />
            {chatNameError && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {chatNameError}
              </p>
            )}
          </div>
        )}

        {/* Chat Name Display (Update Mode) */}
        {!isImporting && isUpdate && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Chat Name
            </label>
            <Input
              type="text"
              value={chatName}
              disabled={true}
              className="bg-gray-100 dark:bg-gray-700"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Chat name will be preserved during update
            </p>
          </div>
        )}

        {/* Chat Type Selection (Group/Individual) */}
        {!isImporting && selectedFile && !isUpdate && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chat Type
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="chatType"
                  value="individual"
                  checked={!isGroup}
                  onChange={() => setIsGroup(false)}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                  disabled={isImporting}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Individual</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="chatType"
                  value="group"
                  checked={isGroup}
                  onChange={() => setIsGroup(true)}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                  disabled={isImporting}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Group</span>
              </label>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Select whether this is a group chat or individual conversation
            </p>
          </div>
        )}

        {/* Date Filter Toggle */}
        {!isImporting && (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="date-filter"
              checked={useDateFilter}
              onChange={(e) => setUseDateFilter(e.target.checked)}
              className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
            />
            <label
              htmlFor="date-filter"
              className="text-sm text-gray-700 dark:text-gray-300"
            >
              Import messages from specific date range
            </label>
          </div>
        )}

        {/* Date Range Inputs */}
        {useDateFilter && !isImporting && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                End Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        )}

        {/* Main Sender Selection */}
        {!isImporting && parsedParticipants.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Main Sender (You)
            </label>
            <select
              value={mainSender || ''}
              onChange={(e) => setMainSender(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              disabled={isImporting}
            >
              <option value="">Select main sender...</option>
              {parsedParticipants.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              The primary sender for this chat (you in individual chats)
            </p>
          </div>
        )}

        {/* Excluded Participants */}
        {!isImporting && parsedParticipants.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Excluded Participants (System Notifications)
            </label>
            <div className="space-y-2 max-h-32 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              {parsedParticipants.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">No participants detected</p>
              ) : (
                parsedParticipants.map((participant) => (
                  <label key={participant} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={excludedParticipants.has(participant)}
                      onChange={() => handleToggleExcluded(participant)}
                      className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                      disabled={isImporting}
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
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-2">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="flex-1"
          >
            {isImporting ? 'Cancel' : 'Close'}
          </Button>
          <Button
            onClick={handleImport}
            disabled={!canSubmit}
            className="flex-1"
          >
            {isImporting ? 'Importing...' : 'Import'}
          </Button>
        </div>

        {/* Info Text */}
        {!isImporting && (
          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
            All processing happens locally in your browser. No data is sent to any server.
          </p>
        )}
      </div>
    </Modal>
  );
}

export default ImportModal;

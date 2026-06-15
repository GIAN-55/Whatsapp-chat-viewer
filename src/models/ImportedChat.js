/**
 * ImportedChat Model - Extended Chat model for imported WhatsApp chats
 * Contains import-specific metadata and references
 */
import Chat from './Chat.js';

export class ImportedChat extends Chat {
  constructor({
    id,
    name,
    avatar,
    isGroup,
    messageCount,
    fileCount,
    lastMessage,
    createdAt,
    themeColor,
    isInverted,
    // Import-specific fields
    sourceType, // 'txt' or 'zip'
    sourceFile, // Original file name
    importDate, // When the chat was imported
    dateRange, // { startDate, endDate } if filtered
    participants, // Array of participant names
    mediaStats, // Statistics about media matching
    messages, // The actual messages (not persisted)
    hasMedia, // Whether chat has media files
    // Settings fields
    mainSender, // Main sender for the chat
    excludedParticipants, // Participants to exclude (system notifications)
    chatName // True chat name for parsing
  }) {
    super({
      id,
      name,
      avatar: avatar || null,
      isGroup,
      messageCount,
      fileCount,
      lastMessage,
      createdAt,
      themeColor: themeColor || '#dcf8c6',
      isInverted: isInverted || false
    });
    
    this.sourceType = sourceType;
    this.sourceFile = sourceFile;
    this.importDate = importDate;
    this.dateRange = dateRange;
    this.participants = participants || [];
    this.mediaStats = mediaStats || null;
    this.messages = messages || [];
    this.hasMedia = hasMedia || false;
    this.isImported = true;
    
    // Settings
    this.mainSender = mainSender || null;
    this.excludedParticipants = excludedParticipants || [];
    this.chatName = chatName || name;
  }
  
  /**
   * Get metadata for persistence (messages stored in IndexedDB)
   */
  toMetadata() {
    return {
      id: this.id,
      name: this.name,
      avatar: this.avatar,
      isGroup: this.isGroup,
      messageCount: this.messageCount,
      fileCount: this.fileCount,
      lastMessage: this.lastMessage,
      createdAt: this.createdAt,
      themeColor: this.themeColor,
      isInverted: this.isInverted,
      sourceType: this.sourceType,
      sourceFile: this.sourceFile,
      importDate: this.importDate,
      dateRange: this.dateRange,
      participants: this.participants,
      mediaStats: this.mediaStats,
      hasMedia: this.hasMedia,
      isImported: this.isImported,
      mainSender: this.mainSender,
      excludedParticipants: this.excludedParticipants,
      chatName: this.chatName
      // Messages are NOT included - they're stored in IndexedDB
    };
  }
  
  /**
   * Create ImportedChat from metadata
   */
  static fromMetadata(metadata) {
    return new ImportedChat({
      ...metadata,
      messages: [] // Messages loaded from IndexedDB separately
    });
  }
  
  /**
   * Check if chat was imported with date filter
   */
  hasDateFilter() {
    return this.dateRange && (this.dateRange.startDate || this.dateRange.endDate);
  }
  
  /**
   * Get display name for source file
   */
  getSourceDisplayName() {
    if (!this.sourceFile) return 'Unknown';
    return this.sourceFile.replace(/\.[^/.]+$/, ''); // Remove extension
  }
}

export default ImportedChat;

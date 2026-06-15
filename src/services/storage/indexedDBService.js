/**
 * IndexedDB Service for storing large amounts of chat messages
 * Supports up to 500k+ messages
 */

import { isAnimatedWebP } from '../../utils/fileUtils';

const DB_NAME = 'WhatsAppViewerDB';
const DB_VERSION = 1;
const MESSAGES_STORE = 'messages';
const CHATS_STORE = 'chats';

class IndexedDBService {
  constructor() {
    this.db = null;
  }

  /**
   * Initialize the database
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create messages store with indexes
        if (!db.objectStoreNames.contains(MESSAGES_STORE)) {
          const messagesStore = db.createObjectStore(MESSAGES_STORE, { keyPath: 'id' });
          messagesStore.createIndex('chatId', 'chatId', { unique: false });
          messagesStore.createIndex('timestamp', 'timestamp', { unique: false });
          messagesStore.createIndex('chatId_timestamp', ['chatId', 'timestamp'], { unique: false });
        }

        // Create chats store for metadata
        if (!db.objectStoreNames.contains(CHATS_STORE)) {
          const chatsStore = db.createObjectStore(CHATS_STORE, { keyPath: 'id' });
          chatsStore.createIndex('importDate', 'importDate', { unique: false });
        }
      };
    });
  }

  /**
   * Save messages for a chat
   */
  async saveMessages(chatId, messages) {
    if (!this.db) await this.init();


    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE], 'readwrite');
      const store = transaction.objectStore(MESSAGES_STORE);

      // Delete existing messages for this chat - wait for completion
      const index = store.index('chatId');
      const deleteRequest = index.openCursor(IDBKeyRange.only(chatId));
      let deleteCount = 0;

      deleteRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          deleteCount++;
          cursor.continue();
        } else {
          // Deletion complete, now add new messages
          addNewMessages();
        }
      };

      deleteRequest.onerror = () => {
        console.error('IndexedDB: delete error:', deleteRequest.error);
        reject(deleteRequest.error);
      };

      // Add new messages in batches
      const addNewMessages = () => {
        let addedCount = 0;
        const batchSize = 500; // Smaller batch size to prevent UI freeze

        const addBatch = (startIndex) => {
          const endIndex = Math.min(startIndex + batchSize, messages.length);
          
          for (let i = startIndex; i < endIndex; i++) {
            const message = {
              ...messages[i],
              chatId: chatId // Ensure chatId is set
            };
            store.put(message);
            addedCount++;
          }

          if (endIndex < messages.length) {
            // Continue with next batch immediately (no setTimeout to keep transaction active)
            addBatch(endIndex);
          } else {
            // All messages added
            transaction.oncomplete = () => {
              resolve(addedCount);
            };
          }
        };

        addBatch(0);
      };

      transaction.onerror = () => {
        console.error('IndexedDB: saveMessages error:', transaction.error);
        reject(transaction.error);
      };
    });
  }

  /**
   * Get messages for a chat (with pagination)
   */
  async getMessages(chatId, options = {}) {
    if (!this.db) await this.init();

    const { limit = Infinity, offset = 0, startDate, endDate } = options;


    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE], 'readonly');
      const store = transaction.objectStore(MESSAGES_STORE);
      const index = store.index('chatId'); // Use simple chatId index, not composite

      const range = IDBKeyRange.only(chatId);
      const messages = [];

      const request = index.openCursor(range);

      request.onsuccess = async (event) => {
        const cursor = event.target.result;
        if (cursor) {
          const message = cursor.value;

          // Apply date filters if specified
          if (startDate && new Date(message.timestamp) < new Date(startDate)) {
            cursor.continue();
            return;
          }
          if (endDate && new Date(message.timestamp) > new Date(endDate)) {
            cursor.continue();
            return;
          }

          // Recreate Blob URLs for attachments that have blobData
          if (message.attachments && message.attachments.length > 0) {
            for (const attachment of message.attachments) {
              if (attachment.blobData && !attachment.url) {
                // Convert base64 back to Blob
                const byteCharacters = atob(attachment.blobData);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: attachment.mimeType });
                attachment.url = URL.createObjectURL(blob);
                
                // Check if WebP sticker is animated and update type
                // Note: We can't use await here because it would close the transaction
                // Instead, we'll check synchronously or defer the check
                if (attachment.type === 'sticker' && attachment.fileName && attachment.fileName.toLowerCase().endsWith('.webp')) {
                  // Mark for async check later
                  attachment.needsAnimatedCheck = true;
                } else if (attachment.type === 'image' && attachment.fileName && attachment.fileName.toLowerCase().includes('sticker') && attachment.fileName.toLowerCase().endsWith('.webp')) {
                  // Fix: Files with "sticker" in name should be classified as stickers
                  attachment.type = 'sticker';
                  attachment.needsAnimatedCheck = true;
                }
              }
            }
          }

          messages.push(message);
          cursor.continue();
        } else {
          // Apply pagination
          const paginatedMessages = messages.slice(offset, offset + limit);
          
          // Perform async checks for animated stickers after all messages are loaded
          const checkAnimatedStickers = async () => {
            for (const message of paginatedMessages) {
              if (message.attachments) {
                for (const attachment of message.attachments) {
                  if (attachment.needsAnimatedCheck && attachment.url) {
                    try {
                      const response = await fetch(attachment.url);
                      const blob = await response.blob();
                      const isAnimated = await isAnimatedWebP(blob);
                      attachment.isAnimated = isAnimated;
                      // Dispatch a custom event to notify UI components
                      window.dispatchEvent(new CustomEvent('stickerAnimationChecked', {
                        detail: { messageId: message.id, fileName: attachment.fileName, isAnimated }
                      }));
                    } catch (error) {
                      console.error('Error checking animated sticker:', error);
                      attachment.isAnimated = false;
                    }
                  }
                }
              }
            }
          };
          
          checkAnimatedStickers();
          
          resolve(paginatedMessages);
        }
      };

      request.onerror = () => {
        console.error('IndexedDB: getMessages error:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get message count for a chat
   */
  async getMessageCount(chatId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE], 'readonly');
      const store = transaction.objectStore(MESSAGES_STORE);
      const index = store.index('chatId');

      const range = IDBKeyRange.only(chatId);
      const request = index.count(range);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get total message count across all chats
   */
  async getTotalMessageCount() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE], 'readonly');
      const store = transaction.objectStore(MESSAGES_STORE);

      const request = store.count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete all messages for a chat
   */
  async deleteMessages(chatId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE], 'readwrite');
      const store = transaction.objectStore(MESSAGES_STORE);
      const index = store.index('chatId');

      const range = IDBKeyRange.only(chatId);
      const request = index.openCursor(range);

      let deletedCount = 0;

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          store.delete(cursor.primaryKey);
          deletedCount++;
          cursor.continue();
        } else {
          transaction.oncomplete = () => resolve(deletedCount);
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Save chat metadata
   */
  async saveChatMetadata(chatMetadata) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([CHATS_STORE], 'readwrite');
      const store = transaction.objectStore(CHATS_STORE);

      const request = store.put(chatMetadata);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get chat metadata
   */
  async getChatMetadata(chatId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([CHATS_STORE], 'readonly');
      const store = transaction.objectStore(CHATS_STORE);

      const request = store.get(chatId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete chat metadata
   */
  async deleteChatMetadata(chatId) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([CHATS_STORE], 'readwrite');
      const store = transaction.objectStore(CHATS_STORE);

      const request = store.delete(chatId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clear all data (for testing/reset)
   */
  async clearAll() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([MESSAGES_STORE, CHATS_STORE], 'readwrite');

      transaction.objectStore(MESSAGES_STORE).clear();
      transaction.objectStore(CHATS_STORE).clear();

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

// Export singleton instance
const indexedDBService = new IndexedDBService();
export default indexedDBService;

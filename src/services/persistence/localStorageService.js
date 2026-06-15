/**
 * LocalStorage Service - Persist metadata for imported chats
 * Stores chat list, file references, and theme colors
 * Does NOT store actual file content or messages
 */

const STORAGE_KEYS = {
  IMPORTED_CHATS: 'whatsapp_viewer_imported_chats',
  SETTINGS: 'whatsapp_viewer_settings',
  THEME_COLORS: 'whatsapp_viewer_theme_colors'
};

/**
 * Save imported chat metadata to localStorage
 * @param {Array} chats - Array of chat metadata objects
 */
export function saveImportedChats(chats) {
  try {
    // Save only essential chat metadata (exclude messages to avoid quota exceeded)
    const chatsMetadata = chats.map(chat => ({
      id: chat.id,
      name: chat.name,
      avatar: chat.avatar,
      isGroup: chat.isGroup,
      messageCount: chat.messageCount,
      mediaCount: chat.mediaCount,
      fileCount: chat.fileCount,
      linkCount: chat.linkCount,
      isImported: chat.isImported,
      createdAt: chat.createdAt
    }));
    
    localStorage.setItem(STORAGE_KEYS.IMPORTED_CHATS, JSON.stringify(chatsMetadata));
  } catch (error) {
    console.error('Failed to save imported chats:', error);
  }
}

/**
 * Load imported chat metadata from localStorage
 * @returns {Array} Array of chat metadata objects
 */
export function loadImportedChats() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.IMPORTED_CHATS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load imported chats:', error);
    return [];
  }
}

/**
 * Clear imported chats from localStorage
 */
export function clearImportedChats() {
  try {
    localStorage.removeItem(STORAGE_KEYS.IMPORTED_CHATS);
  } catch (error) {
    console.error('Failed to clear imported chats:', error);
  }
}

/**
 * Save settings to localStorage
 * @param {Object} settings - Settings object
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
}

/**
 * Load settings from localStorage
 * @returns {Object} Settings object
 */
export function loadSettings() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to load settings:', error);
    return {};
  }
}

/**
 * Save theme colors to localStorage
 * @param {Object} themeColors - Theme colors object
 */
export function saveThemeColors(themeColors) {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME_COLORS, JSON.stringify(themeColors));
  } catch (error) {
    console.error('Failed to save theme colors:', error);
  }
}

/**
 * Load theme colors from localStorage
 * @returns {Object} Theme colors object
 */
export function loadThemeColors() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.THEME_COLORS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to load theme colors:', error);
    return {};
  }
}

/**
 * Get storage usage estimate
 * @returns {Object} Storage usage information
 */
export function getStorageUsage() {
  let totalSize = 0;
  let itemCount = 0;
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    totalSize += (key.length + value.length) * 2; // UTF-16 uses 2 bytes per character
    itemCount++;
  }
  
  // localStorage typically has 5-10MB limit
  const maxSize = 5 * 1024 * 1024; // 5MB
  const percentage = (totalSize / maxSize) * 100;
  
  return {
    totalSize,
    maxSize,
    percentage,
    itemCount,
    remaining: maxSize - totalSize
  };
}

/**
 * Clear all WhatsApp Viewer data from localStorage
 */
export function clearAllData() {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear all data:', error);
  }
}

/**
 * Export data as JSON for backup
 * @returns {string} JSON string of all data
 */
export function exportData() {
  const data = {
    importedChats: loadImportedChats(),
    settings: loadSettings(),
    themeColors: loadThemeColors(),
    exportDate: new Date().toISOString()
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Import data from JSON backup
 * @param {string} jsonData - JSON string of backup data
 */
export function importData(jsonData) {
  try {
    const data = JSON.parse(jsonData);
    
    if (data.importedChats) {
      localStorage.setItem(STORAGE_KEYS.IMPORTED_CHATS, JSON.stringify(data.importedChats));
    }
    
    if (data.settings) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    }
    
    if (data.themeColors) {
      localStorage.setItem(STORAGE_KEYS.THEME_COLORS, JSON.stringify(data.themeColors));
    }
    
    return true;
  } catch (error) {
    console.error('Failed to import data:', error);
    return false;
  }
}

export default {
  STORAGE_KEYS,
  saveImportedChats,
  loadImportedChats,
  clearImportedChats,
  saveSettings,
  loadSettings,
  saveThemeColors,
  loadThemeColors,
  getStorageUsage,
  clearAllData,
  exportData,
  importData
};

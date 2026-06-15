/**
 * Text Exporter - Handles exporting links and messages to TXT format
 */
import { downloadFile } from './fileExporter.js';

/**
 * Export links to TXT file
 * @param {Array} links - Array of link strings
 * @param {string} filename - The filename for the export
 */
export function exportLinksToTxt(links, filename = 'links.txt') {
  if (links.length === 0) {
    throw new Error('No links to export');
  }
  
  const content = links.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadFile(blob, filename);
}

/**
 * Copy links to clipboard
 * @param {Array} links - Array of link strings
 * @returns {Promise<boolean>} Success status
 */
export async function copyLinksToClipboard(links) {
  if (links.length === 0) {
    throw new Error('No links to copy');
  }
  
  const content = links.join('\n');
  
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch (err) {
    console.error('Failed to copy links to clipboard:', err);
    throw new Error('Failed to copy links to clipboard');
  }
}

/**
 * Copy image to clipboard
 * @param {Blob} blob - Image blob
 * @returns {Promise<boolean>} Success status
 */
export async function copyImageToClipboard(blob) {
  if (!blob) {
    throw new Error('No image to copy');
  }
  
  try {
    // Create a ClipboardItem with the blob
    const clipboardItem = new ClipboardItem({
      [blob.type]: blob
    });
    await navigator.clipboard.write([clipboardItem]);
    return true;
  } catch (err) {
    console.error('Failed to copy image to clipboard:', err);
    // Fallback: try to copy as data URL
    try {
      const reader = new FileReader();
      const dataUrl = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      await navigator.clipboard.writeText(dataUrl);
      return true;
    } catch (fallbackErr) {
      console.error('Fallback copy also failed:', fallbackErr);
      throw new Error('Failed to copy image to clipboard');
    }
  }
}

/**
 * Export messages to TXT file in WhatsApp format
 * @param {Array} messages - Array of message objects
 * @param {string} filename - The filename for the export
 * @param {Object} options - Export options
 */
export function exportMessagesToTxt(messages, filename = 'messages.txt', options = {}) {
  if (messages.length === 0) {
    throw new Error('No messages to export');
  }
  
  const { includeDate = true, includeTime = true, includeSender = true } = options;
  
  const lines = messages.map(msg => {
    const timestamp = new Date(msg.timestamp);
    const dateStr = timestamp.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
      year: '2-digit' 
    });
    const timeStr = timestamp.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
    
    let line = '';
    
    if (includeDate || includeTime) {
      const dateTimeParts = [];
      if (includeDate) dateTimeParts.push(dateStr);
      if (includeTime) dateTimeParts.push(timeStr);
      line += `[${dateTimeParts.join(', ')}] `;
    }
    
    if (includeSender && msg.sender) {
      line += `${msg.sender}: `;
    }
    
    line += msg.text || '';
    
    // Add attachment info if present
    if (msg.attachments && msg.attachments.length > 0) {
      msg.attachments.forEach(att => {
        if (att.missing) {
          line += `\n[${att.type} omitido]`;
        } else {
          line += `\n[Archivo adjunto: ${att.fileName}]`;
        }
      });
    }
    
    return line;
  });
  
  const content = lines.join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  downloadFile(blob, filename);
}

/**
 * Export chat conversation to TXT
 * @param {Object} chat - Chat object with messages
 * @param {string} filename - The filename for the export
 * @param {Object} options - Export options
 */
export function exportChatToTxt(chat, filename, options = {}) {
  const defaultFilename = `${chat.name.replace(/[^a-z0-9]/gi, '_')}_export.txt`;
  exportMessagesToTxt(chat.messages, filename || defaultFilename, options);
}

/**
 * Extract links from messages
 * @param {Array} messages - Array of message objects
 * @returns {Array} Array of link strings
 */
export function extractLinksFromMessages(messages) {
  const links = [];
  const linkRegex = /(https?:\/\/[^\s]+)/g;
  
  messages.forEach(msg => {
    if (msg.text) {
      let match;
      while ((match = linkRegex.exec(msg.text)) !== null) {
        links.push(match[1]);
      }
    }
    
    // Also check for links in attachments if they're URLs
    if (msg.attachments) {
      msg.attachments.forEach(att => {
        if (att.url && att.url.startsWith('http')) {
          links.push(att.url);
        }
      });
    }
  });
  
  return [...new Set(links)]; // Remove duplicates
}

/**
 * Export chat links to TXT
 * @param {Object} chat - Chat object with messages
 * @param {string} filename - The filename for the export
 */
export function exportChatLinksToTxt(chat, filename) {
  const links = extractLinksFromMessages(chat.messages);
  const defaultFilename = `${chat.name.replace(/[^a-z0-9]/gi, '_')}_links.txt`;
  exportLinksToTxt(links, filename || defaultFilename);
}

export default {
  exportLinksToTxt,
  copyLinksToClipboard,
  copyImageToClipboard,
  exportMessagesToTxt,
  exportChatToTxt,
  exportChatLinksToTxt,
  extractLinksFromMessages
};

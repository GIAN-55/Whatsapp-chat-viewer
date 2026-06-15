/**
 * TXT Parser for WhatsApp exports
 * Two-phase approach: detect message start, then classify content
 */

// Phase 1: Message start detection pattern
// Captures date, time, and everything after the bracket
// Supports both comma and space as date-time separator
// We'll split sender and content later to handle colons in names
const MESSAGE_START = /^\[(\d{1,2}-\d{1,2}-\d{2,4})[,\s]+(\d{1,2}:\d{2}:\d{2})\]\s+(.*)$/;

// Phase 2: Content classification patterns
const CONTENT_PATTERNS = {
  sticker: /^<adjunto:\s*.*\.(webp|WEBP)>$/i,
  image: /^<adjunto:\s*.*\.(jpg|jpeg|png|gif|bmp|webp|JPG|JPEG|PNG|GIF|BMP|WEBP)>$/i,
  video: /^<adjunto:\s*.*\.(mp4|mov|avi|mkv|webm|flv|wmv|MP4|MOV|AVI|MKV|WEBM|FLV|WMV)>$/i,
  audio: /^<adjunto:\s*.*\.(opus|ogg|mp3|m4a|wav|aac|flac|wma|OPUS|OGG|MP3|M4A|WAV|AAC|FLAC|WMA)>$/i,
  document: /^<adjunto:\s*.*\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|rtf|odt|ods|odp|csv|PDF|DOC|DOCX|XLS|XLSX|PPT|PPTX|TXT|RTF|ODT|ODS|ODP|CSV)>$/i,
  link: /https?:\/\/\S+/i
};

// Omitted media patterns (deleted/missing media)
// Note: These may have special Unicode characters like left-to-right mark (‎)
const OMITTED_PATTERNS = {
  sticker: /^[\u200E\u200B\u200C\u200D]*sticker omitido$/i,
  image: /^[\u200E\u200B\u200C\u200D]*imagen omitida?$/i,
  video: /^[\u200E\u200B\u200C\u200D]*video omitido$/i,
  audio: /^[\u200E\u200B\u200C\u200D]*audio omitido$/i,
  gif: /^[\u200E\u200B\u200C\u200D]*GIF omitido$/i,
  document: /^[\u200E\u200B\u200C\u200D]*documento omitido$/i
};

// System message patterns (language-agnostic patterns)
const SYSTEM_PATTERNS = [
  // Group creation
  /cre[óo] este grupo/i,
  /created this group/i,
  // Encryption notice
  /Los mensajes y las llamadas est[áa]n cifrados/i,
  /messages and calls are end-to-end encrypted/i,
  
  // Group description changes (first and third person)
  /cambiaste la descripci[óo]n del grupo/i,
  /cambi[óo] la descripci[óo]n del grupo/i,
  /borraste la descripci[óo]n del grupo/i,
  /changed the group description/i,
  
  // Group settings changes
  /cambiaste los ajustes del grupo/i,
  /cambi[óo] los ajustes del grupo/i,
  /cambiaste los ajustes de este grupo/i,
  /cambi[óo] los ajustes de este grupo/i,
  /changed group settings/i,
  /changed this group's settings/i,
  
  // Group subject changes (first and third person)
  /cambiaste el asunto/i,
  /cambi[óo] el asunto/i,
  /cambi[óo] el asunto a/i,
  /changed the subject/i,
  
  // Group icon changes
  /cambiaste el [íi]cono de este grupo/i,
  /cambi[óo] el [íi]cono de este grupo/i,
  /changed this group's icon/i,
  
  // Member additions (generic pattern)
  /añadiste a .+ Toca para ver todos los miembros/i,
  /added .+ Tap to see all members/i,
  /añadiste a/i,
  /added to/i,
  /se añadi[óo] a/i,
  /was added to/i,
  
  // Member additions/removals
  /te añadi[óo]/i,
  /añadi[óo]/i,
  /added you/i,
  /sali[óo] del grupo/i,
  /left the group/i,
  /sali[óo]/i,
  
  // Generic pattern for any action with "cambió" or "cambiaste" - catches third person actions
  /cambi[óo] (el|la|los|las) (asunto|descripci[óo]n|[íi]cono|ajustes)/i,
  /cambiaste (el|la|los|las) (asunto|descripci[óo]n|[íi]cono|ajustes)/i
];

/**
 * Classify message content type
 */
function classifyContent(content) {
  const text = content.trim();
  
  // Check for omitted media first (deleted/missing files)
  if (OMITTED_PATTERNS.sticker.test(text)) return 'omitted_sticker';
  if (OMITTED_PATTERNS.image.test(text)) return 'omitted_image';
  if (OMITTED_PATTERNS.video.test(text)) return 'omitted_video';
  if (OMITTED_PATTERNS.audio.test(text)) return 'omitted_audio';
  if (OMITTED_PATTERNS.gif.test(text)) return 'omitted_gif';
  if (OMITTED_PATTERNS.document.test(text)) return 'omitted_document';
  
  // Check for attachments first
  if (CONTENT_PATTERNS.sticker.test(text)) return 'sticker';
  if (CONTENT_PATTERNS.image.test(text)) return 'image';
  if (CONTENT_PATTERNS.video.test(text)) return 'video';
  if (CONTENT_PATTERNS.audio.test(text)) return 'audio';
  if (CONTENT_PATTERNS.document.test(text)) return 'document';
  
  // Check for links
  if (CONTENT_PATTERNS.link.test(text)) return 'link';
  
  // Check for system messages
  for (const pattern of SYSTEM_PATTERNS) {
    if (pattern.test(text)) return 'system';
  }
  
  // Default to text
  return 'text';
}

/**
 * Parse date from WhatsApp format DD-MM-YY or DD-MM-YYYY
 */
function parseWhatsAppDate(dateStr, timeStr) {
  const [day, month, year] = dateStr.split('-').map(Number);
  const [hours, minutes, seconds] = timeStr.split(':').map(Number);
  
  // Handle 2-digit or 4-digit year
  const fullYear = year < 100 ? (year < 50 ? 2000 + year : 1900 + year) : year;
  
  return new Date(fullYear, month - 1, day, hours, minutes, seconds);
}

/**
 * Extract attachment name from content
 */
function extractAttachmentName(content) {
  const match = content.match(/<adjunto:\s*(.+)>/i);
  return match ? match[1] : null;
}

/**
 * Check if a sender name appears to be a system action
 * System actions often start with verbs like "Creaste", "Cambiaste", "Añadiste", etc.
 */
function isSystemSender(sender) {
  const systemSenderPatterns = [
    /cre[óo]/i,
    /cambiaste/i,
    /cambi[óo]/i,
    /añadiste/i,
    /añadi[óo]/i,
    /borraste/i,
    /borr[óo]/i,
    /sali[óo]/i,
    /se añadi[óo]/i
  ];
  
  return systemSenderPatterns.some(pattern => pattern.test(sender));
}

/**
 * Split sender and content from the text after the date bracket
 * Handles senders that may contain colons (e.g., "Group Name: Subtitle")
 * Strategy: Use first ": " and clean sender name
 */
function splitSenderAndContent(text) {
  // Find first occurrence of ": "
  const colonIndex = text.indexOf(': ');
  
  if (colonIndex === -1) {
    return { sender: text.trim(), content: '' };
  }
  
  let sender = text.substring(0, colonIndex).trim();
  let content = text.substring(colonIndex + 2).trim();
  
  // Remove trailing colon from sender if present
  if (sender.endsWith(':')) {
    sender = sender.slice(0, -1).trim();
  }
  
  // Check if this is a system message
  const isSystem = classifyContent(content) === 'system';
  
  if (isSystem) {
    // For system messages, the "sender" is actually the chat name
    // The content is the system message text
    // Don't try to re-split - the chat name is the "sender" for display purposes
    // But we'll mark it as system later
  }
  
  return { sender, content };
}

/**
 * Parse WhatsApp TXT file content
 * @param {string} content - The TXT file content
 * @param {Object} options - Parsing options
 * @param {Date} options.startDate - Optional start date filter
 * @param {Date} options.endDate - Optional end date filter
 * @param {Function} options.onProgress - Progress callback
 * @returns {Object} Parsed chat data
 */
export function parseTxtFile(content, options = {}) {
  const { startDate, endDate, onProgress } = options;
  
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let chatName = null;
  let isGroup = false;
  let participants = new Set();
  let mainSender = null; // Track the main sender (first real user)
  let firstRealUserTimestamp = null; // Track timestamp of first real user message
  let hasSystemMessages = false;
  
  
  let messageIndex = 0;
  
  for (let i = 0; i < lines.length; i++) {
    // Clean line: remove invisible Unicode chars and carriage returns
    // Don't trim the line yet - we need to preserve internal structure
    let line = lines[i].replace(/\r/g, '').replace(/\u200e/g, '').replace(/[\u200B-\u200D\uFEFF]/g, '');
    
    // Skip empty lines (after cleaning)
    if (!line.trim()) continue;
    
    // Phase 1: Check if this is a message start
    const match = line.match(MESSAGE_START);
    
    if (match) {
      // Save previous message if exists
      if (currentMessage) {
        messages.push(currentMessage);
      }
      
      const [, dateStr, timeStr, textAfterBracket] = match;
      const timestamp = parseWhatsAppDate(dateStr, timeStr);
      
      // Split sender and content (handles colons in sender names)
      const { sender, content } = splitSenderAndContent(textAfterBracket);
      
      // Apply date filter if specified
      if (startDate && new Date(timestamp) < new Date(startDate)) continue;
      if (endDate && new Date(timestamp) > new Date(endDate)) continue;
      
      // Phase 2: Classify content
      const contentType = classifyContent(content);
      const attachmentName = extractAttachmentName(content);
      
      // Check if this is omitted media (deleted/missing files)
      const isOmittedMedia = contentType.startsWith('omitted_');
      
      // For system messages, use a special sender to indicate it's a system message
      // but keep the original sender for display purposes
      const isSystemByContent = contentType === 'system';
      const isSystemBySender = isSystemSender(sender);
      const isSystem = isSystemByContent || isSystemBySender;
      if (isSystem) {
        hasSystemMessages = true;
      }
      const displaySender = isSystem ? 'System' : sender;
      
      // Exclude 'Tú', 'You', chat name, and system senders from participants
      const isSelf = sender === 'Tú' || sender === 'You';
      const isChatName = chatName && sender === chatName;
      
      // Only add real senders to participants (not system messages, not self, not chat name, not system senders)
      if (!isSystem && !isSelf && !isChatName) {
        participants.add(sender);
        if (participants.size > 1) {
          isGroup = true;
        }
        
        // Track first real user message and main sender
        if (!mainSender) {
          mainSender = sender;
          firstRealUserTimestamp = timestamp;
        }
      }
      
      // Clean text: if it's an attachment, remove the <adjunto:...> text
      let cleanText = content;
      if (attachmentName) {
        cleanText = ''; // Attachments have no text content
      }
      
      // Determine if this has actual media (not omitted)
      const hasActualMedia = !isOmittedMedia && ['sticker', 'image', 'video', 'audio', 'document'].includes(contentType);
      
      currentMessage = {
        id: `msg-${messageIndex++}`,
        timestamp: timestamp.toISOString(),
        sender: displaySender,
        originalSender: sender, // Keep original sender for reference
        text: cleanText,
        type: contentType,
        isSystem: isSystem,
        hasMedia: hasActualMedia, // Only mark as media if not omitted
        isOmittedMedia: isOmittedMedia, // Track omitted media separately
        attachmentName: attachmentName,
        links: contentType === 'link' ? content.match(/https?:\/\/\S+/gi) || [] : [],
        hasLinks: contentType === 'link',
        attachments: [] // Will be populated by mediaMatcher for ZIP imports
      };
      
      // Set chat name from first non-system message sender if not set
      if (!chatName && !isSystem) {
        chatName = sender;
      }
    } else if (currentMessage) {
      // This is a continuation line (multi-line message)
      currentMessage.text += '\n' + line;
      
      // Re-classify if needed (e.g., link might be in continuation)
      if (!currentMessage.hasLinks) {
        if (CONTENT_PATTERNS.link.test(line)) {
          currentMessage.hasLinks = true;
          currentMessage.links.push(...line.match(/https?:\/\/\S+/gi) || []);
        }
      }
    }
    
    // Progress callback
    if (onProgress && i % 1000 === 0) {
      onProgress({
        stage: 'parsing',
        processed: i,
        total: lines.length,
        percentage: Math.round((i / lines.length) * 100)
      });
    }
  }
  
  // Don't forget the last message
  if (currentMessage) {
    messages.push(currentMessage);
  }
  
  if (hasSystemMessages) {
    participants.add('System');
  }
  
  // Sort messages by timestamp
  messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  
  // Don't filter messages - show all messages regardless of when they were sent
  let filteredMessages = messages;
  
  // Determine chat name from participants
  if (isGroup) {
    // For groups, use the main sender (first real user) as the primary sender
    chatName = mainSender || 'Group Chat';
  }
  
  
  return {
    chatName: chatName || 'WhatsApp Chat',
    isGroup: isGroup,
    participants: Array.from(participants),
    messages: filteredMessages,
    messageCount: filteredMessages.length,
    mediaCount: filteredMessages.filter(m => m.hasMedia).length,
    linkCount: filteredMessages.filter(m => m.hasLinks).length
  };
}

/**
 * Parse TXT file in chunks for large files
 * @param {string} content - The TXT file content
 * @param {Object} options - Parsing options
 * @param {number} options.chunkSize - Number of lines per chunk
 * @returns {AsyncGenerator} Generator yielding parsed chunks
 */
export async function* parseTxtFileInChunks(content, options = {}) {
  const { chunkSize = 1000, startDate, endDate } = options;
  
  const lines = content.split('\n');
  const totalChunks = Math.ceil(lines.length / chunkSize);
  
  let currentMessage = null;
  let chatName = null;
  let isGroup = false;
  let participants = new Set();
  let messageIndex = 0;
  let mainSender = null;
  let firstRealUserTimestamp = null;
  
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const startLine = chunkIndex * chunkSize;
    const endLine = Math.min(startLine + chunkSize, lines.length);
    const chunkMessages = [];
    
    for (let i = startLine; i < endLine; i++) {
      // Clean line: remove invisible Unicode chars and carriage returns
      // Don't trim the line yet - we need to preserve internal structure
      let line = lines[i].replace(/\r/g, '').replace(/\u200e/g, '').replace(/[\u200B-\u200D\uFEFF]/g, '');
      
      // Skip empty lines (after cleaning)
      if (!line.trim()) continue;
      
      // Phase 1: Check if this is a message start
      const match = line.match(MESSAGE_START);
      
      if (match) {
        if (currentMessage) {
          chunkMessages.push(currentMessage);
        }
        
        const [, dateStr, timeStr, textAfterBracket] = match;
        const timestamp = parseWhatsAppDate(dateStr, timeStr);
        
        // Split sender and content (handles colons in sender names)
        const { sender, content } = splitSenderAndContent(textAfterBracket);
        
        if (startDate && timestamp < startDate) continue;
        if (endDate && timestamp > endDate) continue;
        
        // Phase 2: Classify content
        const contentType = classifyContent(content);
        const attachmentName = extractAttachmentName(content);
        
        // For system messages, use a special sender
        const isSystemByContent = contentType === 'system';
        const isSystemBySender = isSystemSender(sender);
        const isSystem = isSystemByContent || isSystemBySender;
        const displaySender = isSystem ? 'System' : sender;
        
        // Exclude 'Tú', 'You', chat name, and system senders from participants
        const isSelf = sender === 'Tú' || sender === 'You';
        const isChatName = chatName && sender === chatName;
        
        // Only add real senders to participants (not system messages, not self, not chat name, not system senders)
        if (!isSystem && !isSelf && !isChatName) {
          participants.add(sender);
          if (participants.size > 1) {
            isGroup = true;
          }
          
          // Track first real user message and main sender
          if (!mainSender) {
            mainSender = sender;
            firstRealUserTimestamp = timestamp;
          }
        }
        
        // Clean text: if it's an attachment, remove the <adjunto:...> text
        let cleanText = content;
        if (attachmentName) {
          cleanText = ''; // Attachments have no text content
        }
        
        currentMessage = {
          id: `msg-${messageIndex++}`,
          timestamp: timestamp.toISOString(),
          sender: displaySender,
          originalSender: sender,
          text: cleanText,
          type: contentType,
          isSystem: isSystem,
          hasMedia: ['sticker', 'image', 'video', 'audio', 'document'].includes(contentType),
          attachmentName: attachmentName,
          links: contentType === 'link' ? content.match(/https?:\/\/\S+/gi) || [] : [],
          hasLinks: contentType === 'link',
          attachments: []
        };
        
        if (!chatName && !isSystem) {
          chatName = sender;
        }
      } else if (currentMessage) {
        currentMessage.text += '\n' + line;
        if (!currentMessage.hasLinks) {
          if (CONTENT_PATTERNS.link.test(line)) {
            currentMessage.hasLinks = true;
            currentMessage.links.push(...line.match(/https?:\/\/\S+/gi) || []);
          }
        }
      }
    }
    
    yield {
      chunkIndex,
      totalChunks,
      messages: chunkMessages,
      progress: Math.round(((chunkIndex + 1) / totalChunks) * 100)
    };
  }
  
  if (currentMessage) {
    yield {
      chunkIndex: totalChunks,
      totalChunks,
      messages: [currentMessage],
      progress: 100
    };
  }
  
  // Final yield with summary and filtered messages
  const allMessages = [];
  // Collect all messages from chunks (this would need to be done differently in practice)
  // For now, just return the summary
  
  yield {
    chunkIndex: totalChunks,
    totalChunks,
    messages: [],
    progress: 100,
    summary: {
      chatName: isGroup ? (mainSender || 'Group Chat') : (chatName || 'WhatsApp Chat'),
      isGroup,
      participants: Array.from(participants),
      mainSender,
      firstRealUserTimestamp
    }
  };
}

export default {
  parseTxtFile,
  parseTxtFileInChunks
};

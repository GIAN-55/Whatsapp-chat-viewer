/**
 * Web Worker for background processing of WhatsApp imports
 * Prevents UI blocking during large file parsing
 */

// Since this is a worker file, we need to handle messages
self.onmessage = async function(e) {
  const { type, data } = e.data;
  
  try {
    switch (type) {
      case 'parse_txt':
        await handleParseTxt(data);
        break;
      case 'parse_zip':
        await handleParseZip(data);
        break;
      case 'match_media':
        await handleMatchMedia(data);
        break;
      default:
        throw new Error(`Unknown worker task type: ${type}`);
    }
  } catch (error) {
    self.postMessage({
      type: 'error',
      error: error.message,
      taskId: data.taskId
    });
  }
};

/**
 * Handle TXT parsing in worker
 */
async function handleParseTxt(data) {
  const { content, options, taskId } = data;
  
  // Dynamically import the parser (worker needs to handle this)
  // For now, we'll do basic parsing inline since workers can't easily import modules
  // In a production setup, you'd use a bundler that handles worker imports
  
  const lines = content.split('\n');
  const messages = [];
  let currentMessage = null;
  let chatName = null;
  let isGroup = false;
  let participants = new Set();
  
  const messageLineRegex = /^\[(\d{2}-\d{2}-\d{2},\s\d{2}:\d{2}:\d{2})\]\s(.+?):\s(.*)$/;
  const MEDIA_PATTERNS = {
    sticker: /sticker omitido/i,
    image: /imagen omitida/i,
    video: /video omitido/i,
    audio: /audio omitido/i,
    document: /documento omitido/i,
    gif: /gif omitido/i
  };
  const LINK_REGEX = /(https?:\/\/[^\s]+)/g;
  
  function parseWhatsAppDate(dateStr) {
    const cleanStr = dateStr.replace(/^\[|\]$/g, '');
    const [datePart, timePart] = cleanStr.split(', ');
    if (!datePart || !timePart) return null;
    const [day, month, year] = datePart.split('-').map(Number);
    const [hours, minutes, seconds] = timePart.split(':').map(Number);
    const fullYear = year < 50 ? 2000 + year : 1900 + year;
    return new Date(fullYear, month - 1, day, hours, minutes, seconds);
  }
  
  function detectMediaType(content) {
    for (const [type, pattern] of Object.entries(MEDIA_PATTERNS)) {
      if (pattern.test(content)) return type;
    }
    return null;
  }
  
  function extractLinks(text) {
    const links = [];
    let match;
    while ((match = LINK_REGEX.exec(text)) !== null) {
      links.push(match[1]);
    }
    return links;
  }
  
  const { startDate, endDate } = options || {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const match = line.match(messageLineRegex);
    
    if (match) {
      if (currentMessage) {
        messages.push(currentMessage);
      }
      
      const [, dateStr, sender, text] = match;
      const timestamp = parseWhatsAppDate(dateStr);
      
      if (startDate && timestamp < startDate) continue;
      if (endDate && timestamp > endDate) continue;
      
      if (participants.size > 1) isGroup = true;
      participants.add(sender);
      
      const mediaType = detectMediaType(text);
      const links = extractLinks(text);
      
      currentMessage = {
        id: `msg-${i}`,
        timestamp: timestamp.toISOString(),
        sender: sender,
        text: text,
        mediaType: mediaType,
        hasMedia: !!mediaType,
        links: links,
        hasLinks: links.length > 0,
        attachments: []
      };
      
      if (!chatName) {
        chatName = sender;
      }
    } else if (currentMessage) {
      currentMessage.text += '\n' + line;
      const newLinks = extractLinks(line);
      currentMessage.links.push(...newLinks);
      if (newLinks.length > 0) {
        currentMessage.hasLinks = true;
      }
    }
    
    // Send progress updates
    if (i % 1000 === 0) {
      self.postMessage({
        type: 'progress',
        taskId,
        stage: 'parsing',
        processed: i,
        total: lines.length,
        percentage: Math.round((i / lines.length) * 100)
      });
    }
  }
  
  if (currentMessage) {
    messages.push(currentMessage);
  }
  
  messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  
  self.postMessage({
    type: 'complete',
    taskId,
    result: {
      chatName: chatName || 'WhatsApp Chat',
      isGroup: isGroup,
      participants: Array.from(participants),
      messages: messages,
      messageCount: messages.length
    }
  });
}

/**
 * Handle ZIP parsing in worker
 */
async function handleParseZip(data) {
  const { arrayBuffer, options, taskId } = data;
  
  // For ZIP parsing, we need JSZip which we can't easily import in a worker
  // Send back a message indicating this should be done on main thread
  self.postMessage({
    type: 'error',
    taskId,
    error: 'ZIP parsing must be done on main thread due to JSZip limitations'
  });
}

/**
 * Handle media matching in worker
 */
async function handleMatchMedia(data) {
  const { messages, mediaFiles, taskId } = data;
  
  const TIME_TOLERANCE = 5000;
  const usedMediaFiles = new Set();
  const matchedMessages = [];
  
  function findMatchingMedia(message, mediaFiles, usedMediaFiles) {
    if (!message.hasMedia || !message.timestamp) return null;
    
    const messageTime = new Date(message.timestamp).getTime();
    const mediaType = message.mediaType;
    
    const candidates = mediaFiles
      .map((media, index) => ({ ...media, index }))
      .filter(media => media.type === mediaType && !usedMediaFiles.has(media.index));
    
    if (candidates.length === 0) return null;
    
    const withTimestamps = candidates.filter(m => m.hasTimestamp);
    
    if (withTimestamps.length > 0) {
      let bestMatch = null;
      let minDiff = Infinity;
      
      for (const media of withTimestamps) {
        const mediaTime = media.timestamp.getTime();
        const diff = Math.abs(messageTime - mediaTime);
        
        if (diff < minDiff && diff <= TIME_TOLERANCE) {
          minDiff = diff;
          bestMatch = media;
        }
      }
      
      return bestMatch;
    }
    
    return candidates[0];
  }
  
  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];
    const matchedMedia = findMatchingMedia(message, mediaFiles, usedMediaFiles);
    
    if (matchedMedia) {
      usedMediaFiles.add(matchedMedia.index);
      matchedMessages.push({
        ...message,
        attachments: [{
          id: `attachment-${message.id}`,
          messageId: message.id,
          type: matchedMedia.type,
          fileName: matchedMedia.filename,
          fileSize: matchedMedia.size,
          mimeType: matchedMedia.mimeType,
          mediaIndex: matchedMedia.index // Return index instead of blob URL
        }]
      });
    } else {
      if (message.hasMedia) {
        matchedMessages.push({
          ...message,
          attachments: [{
            id: `attachment-${message.id}-missing`,
            messageId: message.id,
            type: message.mediaType,
            fileName: `${message.mediaType} omitido`,
            fileSize: 0,
            mimeType: null,
            missing: true
          }]
        });
      } else {
        matchedMessages.push(message);
      }
    }
    
    if (i % 100 === 0) {
      self.postMessage({
        type: 'progress',
        taskId,
        stage: 'matching',
        processed: i,
        total: messages.length,
        percentage: Math.round((i / messages.length) * 100)
      });
    }
  }
  
  self.postMessage({
    type: 'complete',
    taskId,
    result: matchedMessages
  });
}

export {}; // Mark as module

/**
 * Mock Data Generator
 * Generates extensive mock data for testing
 */
import Chat from '../models/Chat';
import Message from '../models/Message';
import Attachment from '../models/Attachment';
import { PLACEHOLDER_AVATAR } from '../utils/constants';

// Realistic placeholder URLs for different media types
const IMAGE_URLS = [
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=300&fit=crop'
];

const VIDEO_URLS = [
  'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
  'https://sample-videos.com/video123/mp4/480/big_buck_bunny_480p_1mb.mp4'
];

const AUDIO_URLS = [
  'https://sample-videos.com/audio/mp3/crowd-cheering.mp3',
  'https://sample-videos.com/audio/mp3/bird-singing.mp3'
];

const DOCUMENT_URLS = [
  'https://sample-videos.com/documents/Sample-document.pdf',
  'https://sample-videos.com/documents/Sample-Spreadsheet.xlsx'
];

const GIF_URLS = [
  'https://media.giphy.com/media/3o7TKsQ8Mg2tqLw8y8/giphy.gif',
  'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif'
];

const STICKER_URLS = [
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MCIgZmlsbD0iIzI1RDM2NiIvPjwvc3ZnPg==',
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIHg9IjEwIiB5PSIxMCIgZmlsbD0iI0UxMzA2QyIgcng9IjEwIi8+PC9zdmc+',
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cG9seWdvbiBwb2ludHM9IjUwLDEwIDkwLDkwIDEwLDkwIiBmaWxsPSIjMzRCN0YxIi8+PC9zdmc+',
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48c3RhciBwb2ludHM9IjUwLDIwIDYwLDgwIDQwLDgwIiBmaWxsPSIjRkY5ODAwIi8+PC9zdmc+',
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZWxsaXBzZSBjeD0iNTAiIGN5PSI1MCIgcng9IjQwIiByeT0iMzAiIGZpbGw9IiNBMjU5RkYiLz48L3N2Zz4='
];

// Helper function to generate random date within range
function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper function to get random item from array
function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Helper function to generate random messages
function generateMessages(chatId, count, startDate, endDate) {
  const messages = [];
  const senders = ['You', 'Alice', 'Bob', 'Charlie', 'Diana'];
  const sampleTexts = [
    'Hey, how are you?',
    'What are you up to?',
    'Check this out!',
    'That sounds great!',
    'I\'ll get back to you later',
    'Can you send me the file?',
    'Thanks for your help!',
    'See you tomorrow',
    'Let me know when you\'re free',
    'I\'m working on it',
    'No problem!',
    'That\'s interesting',
    'I agree with you',
    'Let me think about it',
    'Sure thing!',
    '👍',
    '😂',
    '❤️',
    '🎉',
    '🔥',
    '✨'
  ];

  for (let i = 0; i < count; i++) {
    const hasAttachment = Math.random() < 0.7; // 70% chance of attachment
    const attachments = [];
    let isStickerOnly = false;

    if (hasAttachment) {
      // Higher probability for stickers
      const attachmentTypes = ['sticker', 'sticker', 'sticker', 'sticker', 'image', 'video', 'audio', 'document', 'gif', 'link'];
      const type = attachmentTypes[Math.floor(Math.random() * attachmentTypes.length)];
      
      let url, fileName, mimeType;
      switch (type) {
        case 'image':
          url = getRandomItem(IMAGE_URLS);
          fileName = `image_${i}.jpg`;
          mimeType = 'image/jpeg';
          break;
        case 'video':
          url = getRandomItem(VIDEO_URLS);
          fileName = `video_${i}.mp4`;
          mimeType = 'video/mp4';
          break;
        case 'audio':
          url = getRandomItem(AUDIO_URLS);
          fileName = `audio_${i}.mp3`;
          mimeType = 'audio/mpeg';
          break;
        case 'document':
          url = getRandomItem(DOCUMENT_URLS);
          fileName = `document_${i}.pdf`;
          mimeType = 'application/pdf';
          break;
        case 'sticker':
          url = getRandomItem(STICKER_URLS);
          fileName = `sticker_${i}.webp`;
          mimeType = 'image/webp';
          isStickerOnly = true;
          break;
        case 'gif':
          url = getRandomItem(GIF_URLS);
          fileName = `gif_${i}.gif`;
          mimeType = 'image/gif';
          break;
        case 'link':
          url = 'https://example.com';
          fileName = 'Link';
          mimeType = 'text/plain';
          break;
        default:
          url = getRandomItem(IMAGE_URLS);
          fileName = `file_${i}.jpg`;
          mimeType = 'image/jpeg';
      }

      attachments.push(new Attachment({
        id: `attachment-${chatId}-${i}`,
        messageId: `message-${chatId}-${i}`,
        type,
        url,
        fileName,
        fileSize: Math.floor(Math.random() * 10000000),
        mimeType
      }));
    }

    messages.push(new Message({
      id: `message-${chatId}-${i}`,
      chatId,
      text: isStickerOnly ? '' : sampleTexts[Math.floor(Math.random() * sampleTexts.length)],
      sender: senders[Math.floor(Math.random() * senders.length)],
      isSent: Math.random() > 0.5,
      timestamp: randomDate(startDate, endDate),
      attachments,
      replyTo: null,
      isDeleted: false
    }));
  }

  // Sort by timestamp
  return messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

// Generate mock chats
export function generateMockChats() {
  const chats = [];
  const chatConfigs = [
    { name: 'Family Group', isGroup: true, messageCount: 1500, fileCount: 200 },
    { name: 'Alice', isGroup: false, messageCount: 800, fileCount: 50 },
    { name: 'Work Team', isGroup: true, messageCount: 2000, fileCount: 300 },
    { name: 'Bob', isGroup: false, messageCount: 600, fileCount: 40 },
    { name: 'Weekend Plans', isGroup: true, messageCount: 400, fileCount: 80 }
  ];

  const startDate = new Date('2024-01-01');
  const endDate = new Date('2024-12-31');

  chatConfigs.forEach((config, index) => {
    const messages = generateMessages(
      `chat-${index}`,
      config.messageCount,
      startDate,
      endDate
    );

    chats.push(new Chat({
      id: `chat-${index}`,
      name: config.name,
      avatar: PLACEHOLDER_AVATAR,
      isGroup: config.isGroup,
      messageCount: config.messageCount,
      fileCount: config.fileCount,
      lastMessage: messages[messages.length - 1],
      createdAt: startDate,
      themeColor: '#dcf8c6',
      isInverted: false
    }));
  });

  return chats;
}

// Generate mock messages for a specific chat
export function generateMockMessages(chatId, count = 1000) {
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2024-12-31');
  return generateMessages(chatId, count, startDate, endDate);
}

// Generate mock files from messages
export function generateMockFiles(messages) {
  const files = [];
  
  messages.forEach(message => {
    message.attachments.forEach(attachment => {
      files.push({
        ...attachment,
        messageId: message.id,
        messageText: message.text,
        messageTimestamp: message.timestamp,
        chatId: message.chatId
      });
    });
  });
  
  return files;
}

export default {
  generateMockChats,
  generateMockMessages,
  generateMockFiles
};

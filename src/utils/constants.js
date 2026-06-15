/**
 * Application Constants
 */

export const APP_VERSION = '2.0.0';

export const FILE_TYPES = {
  ALL: 'all',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
  STICKER: 'sticker',
  GIF: 'gif',
  LINK: 'link'
};

export const VIEW_MODES = {
  GRID: 'grid',
  LIST: 'list'
};

export const SORT_ORDERS = {
  ASC: 'asc',
  DESC: 'desc'
};

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

export const TABS = {
  CHATS: 'chats',
  FILES: 'files',
  SETTINGS: 'settings'
};

export const DEFAULT_CHAT_BACKGROUND_COLOR = '#dcf8c6';

export const DEFAULT_APP_THEME_COLOR = '#25D366';

export const MESSAGES_PER_PAGE = 100;

export const MAX_MESSAGES_INITIAL_LOAD = 1000;

export const EXPORT_LIMITS = {
  IMAGES: 20,
  DOCUMENTS: 10,
  STICKERS: 15
};

export const PLACEHOLDER_AVATAR = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"%3E%3Crect width="150" height="150" fill="%25D3D3D3"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="%23666"%3EAvatar%3C/text%3E%3C/svg%3E';

export const MOCK_IMAGE_URL = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%25D3D3D3"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="16" fill="%23666"%3EImage%3C/text%3E%3C/svg%3E';

export const MOCK_VIDEO_URL = 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4';

export const MOCK_AUDIO_URL = 'https://sample-videos.com/audio/mp3/crowd-cheering.mp3';

export const MOCK_DOCUMENT_URL = 'https://sample-videos.com/documents/Sample-document.pdf';

export default {
  APP_VERSION,
  FILE_TYPES,
  VIEW_MODES,
  SORT_ORDERS,
  THEMES,
  TABS,
  DEFAULT_CHAT_BACKGROUND_COLOR,
  MESSAGES_PER_PAGE,
  MAX_MESSAGES_INITIAL_LOAD,
  EXPORT_LIMITS,
  PLACEHOLDER_AVATAR,
  MOCK_IMAGE_URL,
  MOCK_VIDEO_URL,
  MOCK_AUDIO_URL,
  MOCK_DOCUMENT_URL
};

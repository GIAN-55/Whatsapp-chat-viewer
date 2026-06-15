/**
 * Types and constants for WhatsApp Parser
 */

export const MessageType = {
  TEXT: 'text',
  ATTACHMENT: 'attachment',
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
  STICKER: 'sticker',
  STICKER_OMITTED: 'sticker_omitted',
  IMAGE_OMITTED: 'image_omitted',
  VIDEO_OMITTED: 'video_omitted',
  AUDIO_OMITTED: 'audio_omitted',
  DOCUMENT_OMITTED: 'document_omitted',
  LINK: 'link',
  SYSTEM_ENCRYPTION: 'system_encryption',
  GROUP_CREATED: 'group_created',
  GROUP_DESCRIPTION_CHANGED: 'group_description_changed',
  GROUP_ICON_CHANGED: 'group_icon_changed',
  GROUP_SUBJECT_CHANGED: 'group_subject_changed',
  GROUP_SETTINGS_CHANGED: 'group_settings_changed',
  MEMBER_ADDED: 'member_added',
  MEMBER_REMOVED: 'member_removed',
  MEMBER_LEFT: 'member_left',
  CALL: 'call',
  DELETED_MESSAGE: 'deleted_message',
  UNKNOWN: 'unknown'
};

/**
 * Parsed message structure
 */
export class ParsedMessage {
  constructor({
    id,
    timestamp = null,
    author = null,
    content = '',
    raw = '',
    type = MessageType.UNKNOWN,
    confidence = 0,
    metadata = {}
  }) {
    this.id = id;
    this.timestamp = timestamp;
    this.author = author;
    this.content = content;
    this.raw = raw;
    this.type = type;
    this.confidence = confidence; // 0-1
    this.metadata = metadata;
  }
}

/**
 * Parser result
 */
export class ParserResult {
  constructor({
    messages = [],
    parserName = '',
    confidence = 0,
    metadata = {}
  }) {
    this.messages = messages;
    this.parserName = parserName;
    this.confidence = confidence; // Overall parser confidence
    this.metadata = metadata;
  }
}

/**
 * Message segment (before parsing)
 */
export class MessageSegment {
  constructor({
    lines = [],
    startIndex = 0,
    endIndex = 0
  }) {
    this.lines = lines;
    this.startIndex = startIndex;
    this.endIndex = endIndex;
  }

  get raw() {
    return this.lines.join('\n');
  }
}

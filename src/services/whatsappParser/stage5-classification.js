/**
 * Stage 5: Message Classification
 * 
 * Detects message types automatically based on content patterns.
 */

import { MessageType } from './types.js';

/**
 * Classification patterns
 */
const PATTERNS = {
  // Attachments
  attachment: /<adjunto:\s*.*>/i,
  
  // Stickers
  sticker: /<adjunto:\s*.*\.webp>/i,
  stickerOmitted: /sticker omitido/i,
  
  // Images
  image: /<adjunto:\s*.*\.(jpg|jpeg|png|gif)>/i,
  imageOmitted: /imagen omitida/i,
  
  // Videos
  video: /<adjunto:\s*.*\.(mp4|mov|avi|mkv)>/i,
  videoOmitted: /video omitido/i,
  
  // Audio
  audio: /<adjunto:\s*.*\.(opus|ogg|mp3|m4a|aac)>/i,
  audioOmitted: /audio omitido/i,
  
  // Documents
  document: /<adjunto:\s*.*\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt)>/i,
  documentOmitted: /documento omitido/i,
  
  // Links
  link: /https?:\/\/\S+/i,
  
  // System messages - Encryption
  encryption: /cifrado|encrypted/i,
  
  // System messages - Group creation
  groupCreated: /cre[óo] este grupo|created this group/i,
  
  // System messages - Group description
  groupDescriptionChanged: /descripci[óo]n del grupo|group description/i,
  
  // System messages - Group icon
  groupIconChanged: /[íi]cono del grupo|group icon/i,
  
  // System messages - Group subject
  groupSubjectChanged: /asunto|subject/i,
  
  // System messages - Group settings
  groupSettingsChanged: /ajustes|settings/i,
  
  // System messages - Member actions
  memberAdded: /añadiste|añadi[óo]|added/i,
  memberRemoved: /eliminaste|elimin[óo]|removed/i,
  memberLeft: /sali[óo]|left/i,
  
  // Calls
  call: /llamada|call/i,
  
  // Deleted messages
  deleted: /mensaje eliminado|message deleted|this message was deleted/i
};

/**
 * Classify a message based on its content
 */
export function classifyMessage(content) {
  const text = content.toLowerCase();
  
  // Check for attachments first (most specific)
  if (PATTERNS.sticker.test(content)) {
    return MessageType.STICKER;
  }
  
  if (PATTERNS.image.test(content)) {
    return MessageType.IMAGE;
  }
  
  if (PATTERNS.video.test(content)) {
    return MessageType.VIDEO;
  }
  
  if (PATTERNS.audio.test(content)) {
    return MessageType.AUDIO;
  }
  
  if (PATTERNS.document.test(content)) {
    return MessageType.DOCUMENT;
  }
  
  if (PATTERNS.attachment.test(content)) {
    return MessageType.ATTACHMENT;
  }
  
  // Check for omitted media
  if (PATTERNS.stickerOmitted.test(text)) {
    return MessageType.STICKER_OMITTED;
  }
  
  if (PATTERNS.imageOmitted.test(text)) {
    return MessageType.IMAGE_OMITTED;
  }
  
  if (PATTERNS.videoOmitted.test(text)) {
    return MessageType.VIDEO_OMITTED;
  }
  
  if (PATTERNS.audioOmitted.test(text)) {
    return MessageType.AUDIO_OMITTED;
  }
  
  if (PATTERNS.documentOmitted.test(text)) {
    return MessageType.DOCUMENT_OMITTED;
  }
  
  // Check for system messages
  if (PATTERNS.encryption.test(text)) {
    return MessageType.SYSTEM_ENCRYPTION;
  }
  
  if (PATTERNS.groupCreated.test(text)) {
    return MessageType.GROUP_CREATED;
  }
  
  if (PATTERNS.groupDescriptionChanged.test(text)) {
    return MessageType.GROUP_DESCRIPTION_CHANGED;
  }
  
  if (PATTERNS.groupIconChanged.test(text)) {
    return MessageType.GROUP_ICON_CHANGED;
  }
  
  if (PATTERNS.groupSubjectChanged.test(text)) {
    return MessageType.GROUP_SUBJECT_CHANGED;
  }
  
  if (PATTERNS.groupSettingsChanged.test(text)) {
    return MessageType.GROUP_SETTINGS_CHANGED;
  }
  
  if (PATTERNS.memberAdded.test(text)) {
    return MessageType.MEMBER_ADDED;
  }
  
  if (PATTERNS.memberRemoved.test(text)) {
    return MessageType.MEMBER_REMOVED;
  }
  
  if (PATTERNS.memberLeft.test(text)) {
    return MessageType.MEMBER_LEFT;
  }
  
  if (PATTERNS.call.test(text)) {
    return MessageType.CALL;
  }
  
  if (PATTERNS.deleted.test(text)) {
    return MessageType.DELETED_MESSAGE;
  }
  
  // Check for links
  if (PATTERNS.link.test(content)) {
    return MessageType.LINK;
  }
  
  // Default to text
  return MessageType.TEXT;
}

/**
 * Calculate confidence score for classification
 */
export function calculateClassificationConfidence(content, type) {
  let confidence = 0.5; // Base confidence
  
  // High confidence for explicit patterns
  if (type === MessageType.STICKER && PATTERNS.sticker.test(content)) {
    confidence = 0.95;
  }
  
  if (type === MessageType.IMAGE && PATTERNS.image.test(content)) {
    confidence = 0.95;
  }
  
  if (type === MessageType.VIDEO && PATTERNS.video.test(content)) {
    confidence = 0.95;
  }
  
  if (type === MessageType.AUDIO && PATTERNS.audio.test(content)) {
    confidence = 0.95;
  }
  
  if (type === MessageType.DOCUMENT && PATTERNS.document.test(content)) {
    confidence = 0.95;
  }
  
  // Medium confidence for system messages
  if (type.startsWith('system_') || type.startsWith('group_') || type.startsWith('member_')) {
    confidence = 0.8;
  }
  
  // Lower confidence for text (could be anything)
  if (type === MessageType.TEXT) {
    confidence = 0.7;
  }
  
  return confidence;
}

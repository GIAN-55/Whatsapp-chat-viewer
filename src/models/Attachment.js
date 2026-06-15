/**
 * Attachment Model - Pure data structure
 * Represents a file attachment in a message
 */
export class Attachment {
  constructor({
    id,
    messageId,
    type,
    url,
    fileName,
    fileSize,
    mimeType,
    thumbnail
  }) {
    this.id = id;
    this.messageId = messageId;
    this.type = type; // 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'gif'
    this.url = url;
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.mimeType = mimeType;
    this.thumbnail = thumbnail;
  }
}

export default Attachment;

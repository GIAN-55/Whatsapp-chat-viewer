/**
 * Image Model - Pure data structure
 * Represents an image attachment
 */
export class Image {
  constructor({
    id,
    messageId,
    url,
    fileName,
    fileSize,
    mimeType,
    thumbnail,
    width,
    height
  }) {
    this.id = id;
    this.messageId = messageId;
    this.url = url;
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.mimeType = mimeType;
    this.thumbnail = thumbnail;
    this.width = width;
    this.height = height;
  }
}

export default Image;

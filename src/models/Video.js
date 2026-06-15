/**
 * Video Model - Pure data structure
 * Represents a video attachment
 */
export class Video {
  constructor({
    id,
    messageId,
    url,
    fileName,
    fileSize,
    mimeType,
    duration,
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
    this.duration = duration;
    this.thumbnail = thumbnail;
    this.width = width;
    this.height = height;
  }
}

export default Video;

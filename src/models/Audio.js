/**
 * Audio Model - Pure data structure
 * Represents an audio attachment
 */
export class Audio {
  constructor({
    id,
    messageId,
    url,
    fileName,
    fileSize,
    mimeType,
    duration
  }) {
    this.id = id;
    this.messageId = messageId;
    this.url = url;
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.mimeType = mimeType;
    this.duration = duration;
  }
}

export default Audio;

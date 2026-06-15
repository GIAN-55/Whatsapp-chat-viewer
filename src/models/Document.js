/**
 * Document Model - Pure data structure
 * Represents a document attachment
 */
export class Document {
  constructor({
    id,
    messageId,
    url,
    fileName,
    fileSize,
    mimeType,
    pageCount
  }) {
    this.id = id;
    this.messageId = messageId;
    this.url = url;
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.mimeType = mimeType;
    this.pageCount = pageCount;
  }
}

export default Document;

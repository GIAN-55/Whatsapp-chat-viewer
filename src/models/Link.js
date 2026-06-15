/**
 * Link Model - Pure data structure
 * Represents a link shared in a message
 */
export class Link {
  constructor({
    id,
    messageId,
    url,
    title,
    description,
    thumbnail
  }) {
    this.id = id;
    this.messageId = messageId;
    this.url = url;
    this.title = title;
    this.description = description;
    this.thumbnail = thumbnail;
  }
}

export default Link;

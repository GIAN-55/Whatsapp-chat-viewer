/**
 * Sticker Model - Pure data structure
 * Represents a sticker attachment
 */
export class Sticker {
  constructor({
    id,
    messageId,
    url,
    emoji,
    packName
  }) {
    this.id = id;
    this.messageId = messageId;
    this.url = url;
    this.emoji = emoji;
    this.packName = packName;
  }
}

export default Sticker;

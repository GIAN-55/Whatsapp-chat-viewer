/**
 * Message Model - Pure data structure
 * Represents a message in a WhatsApp conversation
 */
export class Message {
  constructor({
    id,
    chatId,
    text,
    sender,
    isSent,
    timestamp,
    attachments,
    replyTo,
    isDeleted
  }) {
    this.id = id;
    this.chatId = chatId;
    this.text = text;
    this.sender = sender;
    this.isSent = isSent;
    this.timestamp = timestamp;
    this.attachments = attachments || [];
    this.replyTo = replyTo;
    this.isDeleted = isDeleted;
  }
}

export default Message;

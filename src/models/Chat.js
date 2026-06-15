/**
 * Chat Model - Pure data structure
 * Represents a WhatsApp chat conversation
 */
export class Chat {
  constructor({
    id,
    name,
    avatar,
    isGroup,
    messageCount,
    fileCount,
    lastMessage,
    createdAt,
    themeColor,
    isInverted
  }) {
    this.id = id;
    this.name = name;
    this.avatar = avatar;
    this.isGroup = isGroup;
    this.messageCount = messageCount;
    this.fileCount = fileCount;
    this.lastMessage = lastMessage;
    this.createdAt = createdAt;
    this.themeColor = themeColor;
    this.isInverted = isInverted;
  }
}

export default Chat;

/**
 * MessageBubble Component - Individual message bubble
 */
import { CheckCheck, Check, Download, Play, Image as ImageIcon, FileText, Music, Link2 } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { getUserColor } from '../../utils/userColors';
import { cn } from '../../utils/cn';
import useSettingsStore from '../../store/useSettingsStore';
import { useState } from 'react';
import MediaViewerModal from '../files/MediaViewerModal';

export function MessageBubble({ message, isInverted, selectionMode, isSelected, onToggleSelection, searchQuery, className }) {
  const isSent = isInverted ? !message.isSent : message.isSent;
  const senderColor = getUserColor(message.sender);
  const { chatBackgroundColor, appThemeColor } = useSettingsStore();
  const [mediaViewerOpen, setMediaViewerOpen] = useState(false);
  const [mediaViewerIndex, setMediaViewerIndex] = useState(0);

  // Check if message is a sticker-only message
  const isStickerOnly = message.attachments?.length === 1 && message.attachments[0].type === 'sticker' && message.attachments[0].url;

  // Highlight search query in text
  const highlightText = (text, query) => {
    if (!query || !text) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.split(regex).map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-300 dark:bg-yellow-500 text-black dark:text-white px-0.5 rounded">
          {part}
        </mark>
      ) : part
    );
  };

  const handleAttachmentClick = (attachment, index) => {
    if (attachment.type === 'image' || attachment.type === 'gif' || attachment.type === 'video' || attachment.type === 'audio') {
      setMediaViewerIndex(index);
      setMediaViewerOpen(true);
    }
  };

  const handleDownload = (attachment, e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.fileName;
    link.click();
  };

  const renderAttachment = (attachment, index) => {
    const isMedia = attachment.type === 'image' || attachment.type === 'gif' || attachment.type === 'video' || attachment.type === 'audio';
    
    switch (attachment.type) {
      case 'image':
        if (!attachment.url) return null;
        return (
          <div 
            key={attachment.id}
            onClick={() => handleAttachmentClick(attachment, index)}
            className="relative cursor-pointer group -mx-2 -my-1"
          >
            <img 
              src={attachment.url} 
              alt={attachment.fileName}
              className="max-w-full h-auto rounded-lg"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <ImageIcon className="w-8 h-8 text-white" />
            </div>
          </div>
        );
      case 'gif':
        if (!attachment.url) return null;
        return (
          <div 
            key={attachment.id}
            onClick={() => handleAttachmentClick(attachment, index)}
            className="relative cursor-pointer group -mx-2 -my-1"
          >
            <img 
              src={attachment.url} 
              alt={attachment.fileName}
              className="max-w-full h-auto rounded-lg"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
              <ImageIcon className="w-0 h-8 text-white" />
            </div>
          </div>
        );
      case 'video':
        if (!attachment.url) return null;
        return (
          <div 
            key={attachment.id}
            onClick={() => handleAttachmentClick(attachment, index)}
            className="relative cursor-pointer group -mx-2 -my-1"
          >
            <video 
              src={attachment.url}
              controls
              className="max-w-full h-auto rounded-lg"
            />
          </div>
        );
      case 'audio':
        if (!attachment.url) return null;
        return (
          <div key={attachment.id} className="flex items-center space-x-2 -mx-2 -my-1">
            <div className="w-10 h-10 bg-white/30 dark:bg-black/20 rounded-full flex items-center justify-center">
              <Music className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </div>
            <audio src={attachment.url} controls className="flex-1" />
          </div>
        );
      case 'document':
        return (
          <div 
            key={attachment.id}
            className="flex items-center space-x-2 p-2 bg-white/30 dark:bg-black/20 rounded-lg cursor-pointer hover:bg-white/40 dark:hover:bg-black/30 transition-colors -mx-2 -my-1"
            onClick={() => handleAttachmentClick(attachment, index)}
          >
            <FileText className="w-8 h-8 text-gray-600 dark:text-gray-300" />
            <div className="flex-1">
              <p className="text-sm font-medium">{attachment.fileName}</p>
              <p className="text-xs opacity-70">Document</p>
            </div>
          </div>
        );
      case 'link':
        return (
          <a 
            key={attachment.id}
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline break-all"
          >
            {attachment.url}
          </a>
        );
      case 'sticker':
        if (!attachment.url) return null;
        return (
          <div 
            key={attachment.id}
            className="-mx-2 -my-1"
            style={{ width: '20px', height: '20px', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <img 
              src={attachment.url} 
              alt={attachment.fileName}
              style={{ width: '20px', height: '20px', maxWidth: '20px', maxHeight: '20px', objectFit: 'contain', display: 'block' }}
            />
          </div>
        );
      default:
        return (
          <div 
            key={attachment.id}
            className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-gray-600 rounded-lg -mx-2 -my-1"
          >
            <FileText className="w-8 h-8 text-gray-600 dark:text-gray-300" />
            <div className="flex-1">
              <p className="text-sm font-medium">{attachment.fileName}</p>
              <p className="text-xs opacity-70">{attachment.type}</p>
            </div>
            <button
              onClick={(e) => handleDownload(attachment, e)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-400 rounded-full transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        );
    }
  };
  
  return (
    <div className={cn(
      'flex mb-2',
      isSent ? 'justify-end' : 'justify-start',
      className
    )}>
      {/* Selection checkbox */}
      {selectionMode && (
        <div className="flex items-center mr-2">
          <button
            onClick={onToggleSelection}
            className="w-6 h-6 rounded border-2 flex items-center justify-center transition-colors"
            style={{
              borderColor: isSelected ? appThemeColor : '#ccc',
              backgroundColor: isSelected ? appThemeColor : 'transparent'
            }}
          >
            {isSelected && <Check className="w-4 h-4 text-white" />}
          </button>
        </div>
      )}
      
      {isStickerOnly ? (
        // Sticker-only message - no bubble, just sticker with bars
        <div className="flex flex-col items-start">
          {/* Sender bar */}
          {!isSent && message.sender && (
            <p 
              className="text-xs font-semibold mb-1 px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-full"
              style={{ color: senderColor }}
            >
              {message.sender}
            </p>
          )}
          
          {/* Sticker */}
          <div className="w-5 h-5 flex items-center justify-center overflow-hidden">
            {message.attachments?.filter(a => a.url).map((attachment, index) => renderAttachment(attachment, index))}
          </div>
          
          {/* Date bar */}
          <div className="mt-1 px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded-full text-xs opacity-70">
            {formatDate(message.timestamp, 'time')}
          </div>
        </div>
      ) : (
        // Regular message with bubble
        <div 
          className={cn(
            'max-w-[70%] rounded-lg px-4 py-2',
            isSent ? 'text-white' : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white',
            'shadow-sm'
          )}
          style={isSent ? { backgroundColor: chatBackgroundColor } : {}}
        >
          {/* Sender name for group chats */}
          {!isSent && message.sender && (
            <p 
              className="text-xs font-semibold mb-1"
              style={{ color: senderColor }}
            >
              {message.sender}
            </p>
          )}
          
          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-2 space-y-2">
              {message.attachments.filter(a => a.url).map((attachment, index) => renderAttachment(attachment, index))}
            </div>
          )}
          
          {/* Message text - only show if not document or audio */}
          {message.text && !message.attachments?.some(a => a.type === 'document' || a.type === 'audio') && (
            <p className="text-sm break-words mt-3 whitespace-pre-wrap">
              {highlightText(message.text, searchQuery)}
            </p>
          )}
          
          {/* Timestamp and read status */}
          <div className={cn(
            'flex items-center justify-end mt-1 space-x-1',
            'text-xs opacity-70'
          )}>
            <span>
              {formatDate(message.timestamp, 'time')}
            </span>
            {isSent && (
              <CheckCheck className="w-4 h-4" />
            )}
          </div>
        </div>
      )}

      {/* Media Viewer Modal */}
      {message.attachments && (
        <MediaViewerModal
          isOpen={mediaViewerOpen}
          onClose={() => setMediaViewerOpen(false)}
          files={message.attachments.map(a => ({
            id: a.id,
            fileName: a.fileName,
            type: a.type,
            url: a.url
          }))}
          initialIndex={mediaViewerIndex}
        />
      )}
    </div>
  );
}

export default MessageBubble;

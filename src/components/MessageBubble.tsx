import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Reply, MoreHorizontal, Eye, Download, FileText, Video } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  decryptedContent: string;
  onReaction: (emoji: string) => void;
  onReply: () => void;
  showEmoji: boolean;
  previousMessage?: Message;
  isHidden: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  decryptedContent,
  onReaction,
  onReply,
  isHidden,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showMedia, setShowMedia] = useState(true);

  const renderContent = () => {
    if (isHidden) return '••••••••';

    switch (message.type) {
      case 'image':
        return (
          <div className="relative max-w-xs sm:max-w-sm">
            <img
              src={message.fileUrl}
              alt="Shared image"
              className="rounded-xl max-h-64 object-cover cursor-pointer"
              onClick={() => setShowMedia(!showMedia)}
            />
            {message.isEncrypted && (
              <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/50 text-white text-xs flex items-center gap-1">
                <Eye className="w-3 h-3" /> Encrypted
              </div>
            )}
          </div>
        );
      case 'video':
        return (
          <div className="relative max-w-xs sm:max-w-sm">
            <video
              src={message.fileUrl}
              controls
              className="rounded-xl max-h-64"
            />
            <div className="absolute top-2 left-2 px-2 py-1 rounded bg-black/50 text-white text-xs flex items-center gap-1">
              <Video className="w-3 h-3" /> Video
            </div>
          </div>
        );
      case 'pdf':
        return (
          <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl max-w-xs">
            <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm truncate">{message.fileName}</p>
              <p className="text-gray-500 text-xs">
                {message.fileSize ? `${(message.fileSize / 1024).toFixed(1)} KB` : 'PDF'}
              </p>
            </div>
            <a
              href={message.fileUrl}
              download={message.fileName}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4 text-gray-400" />
            </a>
          </div>
        );
      case 'sticker':
        return (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-6xl sm:text-7xl p-2"
          >
            {decryptedContent}
          </motion.div>
        );
      default:
        return <span>{decryptedContent}</span>;
    }
  };

  const quickReactions = ['❤️', '👍', '😂', '😮', '😢', '😡'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`flex items-end gap-2 max-w-[85%] ${isOwn ? 'flex-row-reverse' : ''}`}>
        {/* Message Bubble */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className={`relative px-4 py-2.5 rounded-2xl ${
            isOwn
              ? 'bg-gradient-to-br from-purple-600 to-violet-700 text-white'
              : 'bg-gray-800 text-white'
          } ${message.type === 'sticker' ? 'bg-transparent p-0' : ''}`}
          style={{
            boxShadow: isOwn 
              ? '0 8px 32px -8px rgba(139, 92, 246, 0.5)'
              : '0 8px 32px -8px rgba(0, 0, 0, 0.3)',
          }}
        >
          {renderContent()}
          
          {/* Encrypted Badge */}
          {message.isEncrypted && message.type === 'text' && !isHidden && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
              <Eye className="w-2.5 h-2.5 text-white" />
            </div>
          )}
        </motion.div>

        {/* Actions */}
        {showActions && !isHidden && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`flex items-center gap-1 ${isOwn ? 'flex-row-reverse' : ''}`}
          >
            <button
              onClick={() => setShowReactionPicker(true)}
              className="p-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              😊
            </button>
            <button
              onClick={onReply}
              className="p-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              <Reply className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg bg-gray-800 text-gray-400 hover:text-white transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Reaction Picker */}
        {showReactionPicker && (
          <div className={`absolute ${isOwn ? 'right-0' : 'left-0'} top-full mt-2 z-50`}>
            <div className="flex gap-1 p-2 bg-gray-800 rounded-xl shadow-xl border border-gray-700">
              {quickReactions.map((emoji) => (
                <motion.button
                  key={emoji}
                  whileHover={{ scale: 1.3 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => { onReaction(emoji); setShowReactionPicker(false); }}
                  className="text-xl p-1 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reactions Display */}
      {message.reactions && message.reactions.length > 0 && (
        <div className={`absolute ${isOwn ? 'right-0' : 'left-0'} -bottom-3 flex gap-1`}>
          {Object.entries(
            message.reactions.reduce((acc, r) => {
              acc[r.emoji] = (acc[r.emoji] || 0) + 1;
              return acc;
            }, {} as Record<string, number>)
          ).map(([emoji, count]) => (
            <motion.div
              key={emoji}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gray-800 rounded-full text-xs border border-gray-700"
            >
              <span>{emoji}</span>
              {count > 1 && <span className="text-gray-400">{count}</span>}
            </motion.div>
          ))}
        </div>
      )}

      {/* Timestamp */}
      <span className={`absolute ${isOwn ? 'right-0' : 'left-0'} -bottom-5 text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity`}>
        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </motion.div>
  );
};

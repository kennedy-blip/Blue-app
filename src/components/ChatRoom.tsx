import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Paperclip, Smile, Video, Phone, LogOut, 
  Users, Shield, Eye, EyeOff, Copy, Check, MoreVertical,
  MapPin, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDoubleTap } from '../hooks/useDoubleTap';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { EmojiPicker } from './EmojiPicker';
import { StickerPicker } from './StickerPicker';
import { CallModal } from './CallModal';
import { FileUploadModal } from './FileUploadModal';
import { LocationModal } from './LocationModal';

export const ChatRoom: React.FC = () => {
  const {
    currentUser, currentRoom, messages, activeCall, isContentHidden,
    sendMessage, addReaction, startCall, answerCall, endCall,
    toggleIncognito, toggleContentHidden, toggleTheme, darkMode,
    getGuestLocation, getDecryptedContent, leaveRoom, isIncognito
  } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showStickers, setShowStickers] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{name: string; lat: number; lng: number} | null>(null);
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleDoubleTap = useDoubleTap(toggleContentHidden);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    sendMessage(messageInput, 'text');
    setMessageInput('');
    setReplyingTo(null);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyCode = () => {
    if (currentRoom) {
      navigator.clipboard.writeText(currentRoom.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      let type: Message['type'] = 'pdf';
      
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';

      sendMessage(file.name, type, { url, name: file.name, size: file.size });
    };
    reader.readAsDataURL(file);
    setShowFileUpload(false);
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessageInput(prev => prev + emoji);
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  const handleStickerSelect = (sticker: string) => {
    sendMessage(sticker, 'sticker');
    setShowStickers(false);
  };

  const handleViewLocation = (userId: string, name: string) => {
    const location = getGuestLocation(userId);
    if (location) {
      setSelectedLocation({ name, lat: location.latitude, lng: location.longitude });
      setShowLocation(true);
    }
  };

  if (!currentUser || !currentRoom) return null;

  const isHost = currentUser.isHost;

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col"
      onClick={handleDoubleTap}
    >
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800 px-4 py-3"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-700 flex items-center justify-center shadow-lg shadow-purple-500/20"
            >
              <Shield className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-white font-semibold text-lg">{currentRoom.name}</h1>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 text-gray-400 text-sm hover:text-purple-400 transition-colors"
                >
                  <span className="font-mono">{currentRoom.id}</span>
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                </button>
                <span className="text-gray-600">•</span>
                <span className="text-gray-400 text-sm">{currentRoom.guests.length} online</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Incognito Badge */}
            {isIncognito && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-3 py-1 rounded-full bg-gray-800 text-gray-400 text-xs font-medium flex items-center gap-1"
              >
                <EyeOff className="w-3 h-3" />
                Incognito
              </motion.div>
            )}

            {/* Call Buttons */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => startCall('voice')}
              className="p-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-green-600 hover:text-white transition-all"
            >
              <Phone className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => startCall('video')}
              className="p-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-blue-600 hover:text-white transition-all"
            >
              <Video className="w-5 h-5" />
            </motion.button>

            {/* Participants */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowParticipants(!showParticipants)}
              className="p-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-purple-600 hover:text-white transition-all"
            >
              <Users className="w-5 h-5" />
            </motion.button>

            {/* Menu */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowMenu(!showMenu)}
                className="p-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-all"
              >
                <MoreVertical className="w-5 h-5" />
              </motion.button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-gray-800 rounded-xl border border-gray-700 shadow-xl overflow-hidden"
                  >
                    <button
                      onClick={() => { toggleIncognito(); setShowMenu(false); }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-gray-300 hover:bg-gray-700 transition-colors"
                    >
                      {isIncognito ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      {isIncognito ? 'Exit Incognito' : 'Incognito Mode'}
                    </button>
                    <button
                      onClick={() => { toggleTheme(); setShowMenu(false); }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-gray-300 hover:bg-gray-700 transition-colors"
                    >
                      {darkMode ? '☀️' : '🌙'}
                      {darkMode ? 'Light Mode' : 'Dark Mode'}
                    </button>
                    <div className="border-t border-gray-700" />
                    <button
                      onClick={() => { leaveRoom(); setShowMenu(false); }}
                      className="w-full px-4 py-3 flex items-center gap-3 text-red-400 hover:bg-gray-700 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Leave Room
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content Area */}
      <div className="flex-1 flex max-w-6xl mx-auto w-full">
        {/* Messages */}
        <div className={`flex-1 flex flex-col ${showParticipants ? 'lg:mr-72' : ''}`}>
          {/* Content Hidden Overlay */}
          <AnimatePresence>
            {isContentHidden && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 bg-gray-900/95 backdrop-blur-lg flex items-center justify-center"
              >
                <div className="text-center">
                  <EyeOff className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Content Hidden</p>
                  <p className="text-gray-500 text-sm">Double-tap to reveal</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Encryption Notice */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 py-3"
            >
              <Shield className="w-4 h-4 text-green-400" />
              <span className="text-gray-500 text-sm">Messages are end-to-end encrypted</span>
            </motion.div>

            <AnimatePresence>
              {messages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.senderId === currentUser.id}
                  decryptedContent={getDecryptedContent(message)}
                  onReaction={(emoji) => addReaction(message.id, emoji)}
                  onReply={() => setReplyingTo(message)}
                  showEmoji={showEmoji}
                  previousMessage={messages[index - 1]}
                  isHidden={isContentHidden}
                />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Reply Preview */}
          <AnimatePresence>
            {replyingTo && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="px-4 py-2 bg-gray-800/50 border-t border-gray-700 flex items-center justify-between"
              >
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <span>Replying to:</span>
                  <span className="text-purple-400 truncate max-w-xs">
                    {getDecryptedContent(replyingTo)}
                  </span>
                </div>
                <button onClick={() => setReplyingTo(null)} className="text-gray-500 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input Area */}
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="sticky bottom-0 p-4 bg-gray-900/80 backdrop-blur-xl border-t border-gray-800"
          >
            <div className="flex items-end gap-2">
              {/* Attachment Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFileUpload(true)}
                className="p-3 rounded-xl bg-gray-800 text-gray-400 hover:text-white transition-colors"
              >
                <Paperclip className="w-5 h-5" />
              </motion.button>

              {/* Input Container */}
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  className="w-full px-4 py-3 pr-24 rounded-2xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setShowEmoji(!showEmoji); setShowStickers(false); }}
                    className="p-2 text-gray-400 hover:text-yellow-400 transition-colors"
                  >
                    <Smile className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => { setShowStickers(!showStickers); setShowEmoji(false); }}
                    className="p-2 text-gray-400 hover:text-purple-400 transition-colors"
                  >
                    😊
                  </motion.button>
                </div>
              </div>

              {/* Send Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                disabled={!messageInput.trim()}
                className="p-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-700 text-white shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Emoji Picker */}
            <AnimatePresence>
              {showEmoji && (
                <EmojiPicker onSelect={handleEmojiSelect} onClose={() => setShowEmoji(false)} />
              )}
            </AnimatePresence>

            {/* Sticker Picker */}
            <AnimatePresence>
              {showStickers && (
                <StickerPicker onSelect={handleStickerSelect} onClose={() => setShowStickers(false)} />
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Participants Panel */}
        <AnimatePresence>
          {showParticipants && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="fixed lg:absolute right-0 top-0 lg:top-[73px] bottom-0 w-72 bg-gray-900/95 backdrop-blur-xl border-l border-gray-800 z-50 overflow-y-auto"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Participants</h3>
                  <button onClick={() => setShowParticipants(false)} className="text-gray-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {currentRoom.guests.map((user) => (
                    <motion.div
                      key={user.id}
                      whileHover={{ x: 5 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition-colors"
                    >
                      <div className="relative">
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="w-10 h-10 rounded-full"
                        />
                        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-gray-900 ${
                          user.isOnline ? 'bg-green-500' : 'bg-gray-500'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium truncate">{user.username}</span>
                          {user.isHost && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-purple-600/30 text-purple-400">
                              Host
                            </span>
                          )}
                        </div>
                        <span className="text-gray-500 text-xs">
                          {user.isOnline ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      {isHost && !user.isHost && user.location && (
                        <button
                          onClick={() => handleViewLocation(user.id, user.username)}
                          className="p-2 text-gray-400 hover:text-purple-400 transition-colors"
                          title="View Location"
                        >
                          <MapPin className="w-4 h-4" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeCall && (
          <CallModal
            call={activeCall}
            isCaller={activeCall.participants[0] === currentUser.id}
            onAnswer={answerCall}
            onEnd={endCall}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showFileUpload && (
          <FileUploadModal
            onSelect={handleFileSelect}
            onClose={() => setShowFileUpload(false)}
            fileInputRef={fileInputRef}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLocation && selectedLocation && (
          <LocationModal
            location={selectedLocation}
            onClose={() => setShowLocation(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

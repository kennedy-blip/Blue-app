import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

const emojiCategories = {
  'Smileys': ['😀', '😂', '🥰', '😎', '🤔', '😴', '🤗', '😇', '🥳', '😜', '🙃', '😊'],
  'Gestures': ['👍', '👎', '👋', '🤝', '👏', '🙏', '✌️', '🤞', '👌', '✋', '🤙', '💪'],
  'Hearts': ['❤️', '💜', '💙', '💚', '💛', '🧡', '🖤', '🤍', '💖', '💕', '💗', '💝'],
  'Objects': ['🎉', '🔥', '⭐', '✨', '💫', '🌟', '💯', '🎁', '🏆', '🎯', '💎', '📌'],
  'Food': ['🍕', '🍔', '🌮', '🍜', '🍣', '🍩', '🍪', '☕', '🍺', '🍷', '🥂', '🎂'],
  'Animals': ['🐶', '🐱', '🐼', '🦊', '🦁', '🐸', '🦋', '🌊', '🌸', '🌺', '🌈', '☀️'],
};

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-full mb-2 left-0 right-0 bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700">
        <span className="text-white font-medium">Emoji</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto p-3">
        {Object.entries(emojiCategories).map(([category, emojis]) => (
          <div key={category} className="mb-3">
            <p className="text-gray-500 text-xs mb-2 px-1">{category}</p>
            <div className="grid grid-cols-8 gap-1">
              {emojis.map((emoji) => (
                <motion.button
                  key={emoji}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onSelect(emoji)}
                  className="text-xl p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

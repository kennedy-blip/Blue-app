import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface StickerPickerProps {
  onSelect: (sticker: string) => void;
  onClose: () => void;
}

const animatedStickers = [
  { id: '1', emoji: '🐱', name: 'Cat' },
  { id: '2', emoji: '🐶', name: 'Dog' },
  { id: '3', emoji: '🦊', name: 'Fox' },
  { id: '4', emoji: '🐼', name: 'Panda' },
  { id: '5', emoji: '🦁', name: 'Lion' },
  { id: '6', emoji: '🐸', name: 'Frog' },
  { id: '7', emoji: '🦋', name: 'Butterfly' },
  { id: '8', emoji: '🌸', name: 'Flower' },
  { id: '9', emoji: '🌈', name: 'Rainbow' },
  { id: '10', emoji: '🔥', name: 'Fire' },
  { id: '11', emoji: '💫', name: 'Star' },
  { id: '12', emoji: '🎉', name: 'Party' },
  { id: '13', emoji: '💖', name: 'Heart' },
  { id: '14', emoji: '✨', name: 'Sparkle' },
  { id: '15', emoji: '🌟', name: 'Glow' },
  { id: '16', emoji: '💯', name: '100' },
  { id: '17', emoji: '👍', name: 'Thumbs Up' },
  { id: '18', emoji: '👋', name: 'Wave' },
  { id: '19', emoji: '🤗', name: 'Hug' },
  { id: '20', emoji: '🙌', name: 'Celebrate' },
];

export const StickerPicker: React.FC<StickerPickerProps> = ({ onSelect, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-full mb-2 left-0 right-0 bg-gray-800 rounded-2xl border border-gray-700 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700">
        <span className="text-white font-medium">Stickers</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3 grid grid-cols-4 gap-2 max-h-64 overflow-y-auto">
        {animatedStickers.map((sticker) => (
          <motion.button
            key={sticker.id}
            whileHover={{ scale: 1.1, rotate: [-5, 5, -5, 0] }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onSelect(sticker.emoji)}
            className="text-4xl p-3 hover:bg-gray-700 rounded-xl transition-colors flex items-center justify-center"
          >
            {sticker.emoji}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

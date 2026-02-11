import React from 'react';
import { motion } from 'framer-motion';
import { X, Image, Video, FileText, Music } from 'lucide-react';

interface FileUploadModalProps {
  onSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClose: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({ onSelect, onClose, fileInputRef }) => {
  const options = [
    { icon: Image, label: 'Photo', accept: 'image/*', color: 'from-pink-500 to-rose-600' },
    { icon: Video, label: 'Video', accept: 'video/*', color: 'from-blue-500 to-cyan-600' },
    { icon: FileText, label: 'Document', accept: '.pdf,.doc,.docx,.txt', color: 'from-orange-500 to-amber-600' },
    { icon: Music, label: 'Audio', accept: 'audio/*', color: 'from-purple-500 to-violet-600' },
  ];

  const handleOptionClick = (accept: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-gray-900 rounded-3xl p-6 w-full max-w-md border border-gray-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white text-xl font-semibold">Attach File</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {options.map((option) => (
            <motion.button
              key={option.label}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleOptionClick(option.accept)}
              className={`flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br ${option.color} text-white transition-all`}
            >
              <option.icon className="w-10 h-10" />
              <span className="font-medium">{option.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={onSelect}
        />
      </motion.div>
    </motion.div>
  );
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Users, Shield, Video, Mic, FileText, MapPin, Eye, Moon, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { createRoom, joinRoom } = useApp();
  const [mode, setMode] = useState<'none' | 'create' | 'join'>('none');
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    createRoom(name);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!roomCode.trim()) {
      setError('Please enter room code');
      return;
    }
    const result = joinRoom(roomCode.toUpperCase(), name);
    if (!result) {
      setError('Room not found or inactive');
      return;
    }
  };

  const features = [
    { icon: Shield, text: 'End-to-End Encryption', color: 'from-green-500 to-emerald-600' },
    { icon: Video, text: 'HD Video Calls', color: 'from-blue-500 to-cyan-600' },
    { icon: Mic, text: 'Crystal Clear Voice', color: 'from-purple-500 to-violet-600' },
    { icon: FileText, text: 'Share Any File', color: 'from-orange-500 to-amber-600' },
    { icon: MapPin, text: 'Location Sharing', color: 'from-red-500 to-rose-600' },
    { icon: Eye, text: 'Incognito Mode', color: 'from-gray-500 to-slate-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-500/20 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              scale: Math.random() * 0.5 + 0.5 
            }}
            animate={{ 
              y: [null, Math.random() * -200 - 100],
              opacity: [0.2, 0.8, 0.2]
            }}
            transition={{ 
              duration: Math.random() * 5 + 5, 
              repeat: Infinity,
              ease: "linear" 
            }}
          />
        ))}
      </div>

      {/* 3D Floating Logo */}
      <motion.div
        initial={{ opacity: 0, y: -50, rotateX: -30 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-8 perspective-1000"
      >
        <div className="relative">
          <motion.div
            animate={{ 
              rotateY: [0, 5, 0, -5, 0],
              rotateX: [0, 2, 0, -2, 0]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 flex items-center justify-center shadow-2xl shadow-purple-500/30 transform-gpu"
              style={{ 
                transformStyle: 'preserve-3d',
                boxShadow: '0 25px 50px -12px rgba(139, 92, 246, 0.5), inset 0 1px 0 rgba(255,255,255,0.2)'
              }}
            >
              <MessageCircle className="w-14 h-14 text-white" strokeWidth={1.5} />
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-700 opacity-30 blur-xl -z-10" />
            </div>
          </motion.div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring" }}
            className="absolute -top-2 -right-2"
          >
            <Sparkles className="w-8 h-8 text-yellow-400" />
          </motion.div>
        </div>
      </motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-violet-300 bg-clip-text text-transparent mb-3 tracking-tight">
          SecureChat
        </h1>
        <p className="text-gray-400 text-lg md:text-xl max-w-md mx-auto">
          End-to-end encrypted messaging with advanced features
        </p>
      </motion.div>

      {/* Feature Pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex flex-wrap justify-center gap-2 mb-10 max-w-2xl"
      >
        {features.map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
            whileHover={{ scale: 1.05, y: -2 }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r ${feature.color} text-white text-sm font-medium shadow-lg`}
          >
            <feature.icon className="w-3.5 h-3.5" />
            <span>{feature.text}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Action Buttons */}
      <AnimatePresence mode="wait">
        {mode === 'none' ? (
          <motion.div
            key="buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px -15px rgba(139, 92, 246, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMode('create')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-violet-700 text-white font-semibold text-lg shadow-xl shadow-purple-500/25 flex items-center gap-2"
            >
              <Users className="w-5 h-5" />
              Create Room
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 20px 40px -15px rgba(59, 130, 246, 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMode('join')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-700 text-white font-semibold text-lg shadow-xl shadow-blue-500/25 flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              Join Room
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md"
          >
            <div className="bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 border border-gray-800 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {mode === 'create' ? 'Create Room' : 'Join Room'}
                </h2>
                <button
                  onClick={() => { setMode('none'); setError(''); }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={mode === 'create' ? handleCreateRoom : handleJoinRoom} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="Enter your name"
                  />
                </div>

                {mode === 'join' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Room Code
                    </label>
                    <input
                      type="text"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono tracking-wider"
                      placeholder="Enter 8-digit code"
                      maxLength={8}
                    />
                  </div>
                )}

                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm"
                  >
                    {error}
                  </motion.p>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-violet-700 text-white font-semibold text-lg shadow-lg shadow-purple-500/25"
                >
                  {mode === 'create' ? 'Create & Enter' : 'Join Room'}
                </motion.button>
              </form>

              {mode === 'create' && (
                <p className="mt-4 text-center text-gray-500 text-sm">
                  A unique room code will be generated for you to share
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-6 flex items-center gap-2 text-gray-500 text-sm"
      >
        <Moon className="w-4 h-4" />
        <span>Dark Mode by Default • Secure & Private</span>
      </motion.div>
    </div>
  );
};

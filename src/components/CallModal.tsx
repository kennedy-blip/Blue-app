import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Video, Phone, PhoneOff, Mic, MicOff, VideoOff, User } from 'lucide-react';
import { Call } from '../types';

interface CallModalProps {
  call: Call;
  isCaller: boolean;
  onAnswer: () => void;
  onEnd: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({ call, isCaller, onAnswer, onEnd }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (call.status === 'active') {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [call.status]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isVideo = call.type === 'video';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/95 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        className={`relative ${isVideo ? 'w-full h-full' : 'w-80'} flex flex-col items-center justify-center`}
      >
        {isVideo && call.status === 'active' ? (
          // Video Call UI
          <div className="relative w-full h-full">
            {/* Main Video (Remote) */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-950 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 rounded-full bg-gray-800 mx-auto mb-4 flex items-center justify-center">
                  <User className="w-16 h-16 text-gray-600" />
                </div>
                <p className="text-gray-400">Remote Video</p>
              </div>
            </div>
            
            {/* PiP (Local Video) */}
            <motion.div
              drag
              dragMomentum={false}
              className="absolute top-20 right-4 w-32 h-44 rounded-2xl bg-gray-800 overflow-hidden shadow-xl border border-gray-700"
            >
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600/20 to-violet-600/20">
                {isVideoOff ? (
                  <VideoOff className="w-8 h-8 text-gray-500" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        ) : (
          // Voice Call / Ringing UI
          <div className="text-center">
            {/* Avatar */}
            <motion.div
              animate={call.status === 'ringing' ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`w-32 h-32 rounded-full ${
                isVideo ? 'bg-gradient-to-br from-blue-500 to-cyan-600' : 'bg-gradient-to-br from-green-500 to-emerald-600'
              } mx-auto mb-6 flex items-center justify-center shadow-2xl`}
              style={{
                boxShadow: isVideo 
                  ? '0 0 60px -15px rgba(59, 130, 246, 0.5)'
                  : '0 0 60px -15px rgba(34, 197, 94, 0.5)'
              }}
            >
              {isVideo ? (
                <Video className="w-14 h-14 text-white" />
              ) : (
                <Phone className="w-14 h-14 text-white" />
              )}
            </motion.div>

            {/* Status */}
            <h2 className="text-white text-2xl font-semibold mb-2">
              {isCaller ? 'Calling...' : 'Incoming Call'}
            </h2>
            <p className="text-gray-400 mb-2">
              {isVideo ? 'Video Call' : 'Voice Call'}
            </p>
            
            {call.status === 'active' && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-green-400 font-mono text-lg"
              >
                {formatDuration(duration)}
              </motion.p>
            )}

            {call.status === 'ringing' && !isCaller && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-1 mt-4"
              >
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    className="w-2 h-2 rounded-full bg-green-400"
                  />
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Controls */}
        <div className={`absolute ${isVideo && call.status === 'active' ? 'bottom-10' : 'bottom-0 mt-8'} flex items-center gap-4`}>
          {call.status === 'ringing' && !isCaller ? (
            // Incoming Call Controls
            <div className="flex items-center gap-6">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onEnd}
                className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30"
              >
                <PhoneOff className="w-7 h-7 text-white" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onAnswer}
                className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/30"
              >
                <Phone className="w-7 h-7 text-white" />
              </motion.button>
            </div>
          ) : (
            // Active Call Controls
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMuted(!isMuted)}
                className={`w-12 h-12 rounded-full ${isMuted ? 'bg-red-500' : 'bg-gray-700'} flex items-center justify-center transition-colors`}
              >
                {isMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onEnd}
                className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30"
              >
                <PhoneOff className="w-7 h-7 text-white" />
              </motion.button>

              {isVideo && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsVideoOff(!isVideoOff)}
                  className={`w-12 h-12 rounded-full ${isVideoOff ? 'bg-red-500' : 'bg-gray-700'} flex items-center justify-center transition-colors`}
                >
                  {isVideoOff ? <VideoOff className="w-5 h-5 text-white" /> : <Video className="w-5 h-5 text-white" />}
                </motion.button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

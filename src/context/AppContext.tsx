import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Room, Message, Call, Sticker } from '../types';
import { chatService } from '../backend/chatService';
import { decryptMessage } from '../utils/encryption';

interface AppState {
  currentUser: User | null;
  currentRoom: Room | null;
  messages: Message[];
  activeCall: Call | null;
  stickers: Sticker[];
  isIncognito: boolean;
  isContentHidden: boolean;
  darkMode: boolean;
  theme: 'dark' | 'light';
}

interface AppContextType extends AppState {
  createRoom: (hostName: string) => { room: Room; host: User };
  joinRoom: (roomId: string, guestName: string) => { room: Room; guest: User } | null;
  sendMessage: (content: string, type?: Message['type'], fileData?: { url: string; name: string; size: number }) => void;
  addReaction: (messageId: string, emoji: string) => void;
  startCall: (type: 'voice' | 'video') => void;
  answerCall: () => void;
  endCall: () => void;
  toggleIncognito: () => void;
  toggleContentHidden: () => void;
  toggleTheme: () => void;
  getGuestLocation: (guestId: string) => User['location'] | null;
  getDecryptedContent: (message: Message) => string;
  leaveRoom: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    currentRoom: null,
    messages: [],
    activeCall: null,
    stickers: chatService.getStickers(),
    isIncognito: false,
    isContentHidden: false,
    darkMode: true,
    theme: 'dark',
  });

  useEffect(() => {
    // Set up event listeners
    chatService.on('newMessage', (data) => {
      const { message } = data as { roomId: string; message: Message };
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, message],
      }));
    });

    chatService.on('reactionUpdate', (data) => {
      const { message } = data as { roomId: string; message: Message };
      setState(prev => ({
        ...prev,
        messages: prev.messages.map(m => m.id === message.id ? message : m),
      }));
    });

    chatService.on('incomingCall', (data) => {
      const { call } = data as { call: Call };
      setState(prev => ({ ...prev, activeCall: call }));
    });

    chatService.on('callAnswered', (call) => {
      setState(prev => ({ ...prev, activeCall: call as Call }));
    });

    chatService.on('callEnded', () => {
      setState(prev => ({ ...prev, activeCall: null }));
    });

    chatService.on('incognitoToggled', (room) => {
      setState(prev => ({
        ...prev,
        isIncognito: (room as Room).isIncognito,
        currentRoom: room as Room,
      }));
    });

    chatService.on('userJoined', (data) => {
      const { room } = data as { room: Room; user: User };
      setState(prev => ({ ...prev, currentRoom: room }));
    });
  }, []);

  const createRoom = (hostName: string) => {
    const { room, host } = chatService.createRoom(hostName);
    setState(prev => ({
      ...prev,
      currentUser: host,
      currentRoom: room,
      messages: [],
    }));
    return { room, host };
  };

  const joinRoom = (roomId: string, guestName: string) => {
    const result = chatService.joinRoom(roomId, guestName);
    if (result) {
      setState(prev => ({
        ...prev,
        currentUser: result.guest,
        currentRoom: result.room,
        messages: chatService.getMessages(roomId),
      }));
    }
    return result;
  };

  const sendMessage = (content: string, type: Message['type'] = 'text', fileData?: { url: string; name: string; size: number }) => {
    if (!state.currentRoom) return;
    chatService.sendMessage(state.currentRoom.id, content, type, fileData);
  };

  const addReaction = (messageId: string, emoji: string) => {
    if (!state.currentRoom) return;
    chatService.addReaction(messageId, state.currentRoom.id, emoji);
  };

  const startCall = (type: 'voice' | 'video') => {
    if (!state.currentRoom) return;
    const call = chatService.startCall(state.currentRoom.id, type);
    if (call) {
      setState(prev => ({ ...prev, activeCall: call }));
    }
  };

  const answerCall = () => {
    chatService.answerCall();
  };

  const endCall = () => {
    chatService.endCall();
  };

  const toggleIncognito = () => {
    if (!state.currentRoom) return;
    chatService.toggleIncognito(state.currentRoom.id);
  };

  const toggleContentHidden = () => {
    setState(prev => ({ ...prev, isContentHidden: !prev.isContentHidden }));
  };

  const toggleTheme = () => {
    setState(prev => ({
      ...prev,
      darkMode: !prev.darkMode,
      theme: prev.darkMode ? 'light' : 'dark',
    }));
  };

  const getGuestLocation = (guestId: string) => {
    if (!state.currentRoom) return null;
    return chatService.getGuestLocation(state.currentRoom.id, guestId);
  };

  const getDecryptedContent = (message: Message): string => {
    if (!message.isEncrypted) return message.content;
    return decryptMessage(message.content);
  };

  const leaveRoom = () => {
    setState(prev => ({
      ...prev,
      currentUser: null,
      currentRoom: null,
      messages: [],
      activeCall: null,
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        createRoom,
        joinRoom,
        sendMessage,
        addReaction,
        startCall,
        answerCall,
        endCall,
        toggleIncognito,
        toggleContentHidden,
        toggleTheme,
        getGuestLocation,
        getDecryptedContent,
        leaveRoom,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export interface User {
  id: string;
  username: string;
  avatar: string;
  isHost: boolean;
  isOnline: boolean;
  location?: {
    latitude: number;
    longitude: number;
    city?: string;
    country?: string;
  };
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'pdf' | 'audio' | 'sticker' | 'reaction';
  timestamp: Date;
  isEncrypted: boolean;
  reactions?: Reaction[];
  replyTo?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
}

export interface Reaction {
  id: string;
  emoji: string;
  userId: string;
}

export interface Room {
  id: string;
  name: string;
  hostId: string;
  guests: User[];
  createdAt: Date;
  isActive: boolean;
  isIncognito: boolean;
}

export interface Call {
  id: string;
  roomId: string;
  type: 'voice' | 'video';
  status: 'ringing' | 'active' | 'ended';
  participants: string[];
  startedAt: Date;
  endedAt?: Date;
}

export interface Sticker {
  id: string;
  url: string;
  name: string;
  category: string;
}

export interface Notification {
  id: string;
  type: 'message' | 'call' | 'join' | 'leave';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

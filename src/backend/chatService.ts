import { v4 as uuidv4 } from 'uuid';
import { Message, Room, User, Call, Sticker } from '../types';
import { encryptMessage, generateRoomCode, generateUserId } from '../utils/encryption';

// Simulated Backend Service
class ChatService {
  private currentUser: User | null = null;
  private rooms: Map<string, Room> = new Map();
  private messages: Map<string, Message[]> = new Map();
  private listeners: Map<string, ((data: unknown) => void)[]> = new Map();
  private activeCall: Call | null = null;

  constructor() {
    this.initializeStickers();
  }

  private stickers: Sticker[] = [];

  private initializeStickers() {
    this.stickers = [
      { id: '1', url: '😀', name: 'happy', category: 'faces' },
      { id: '2', url: '😂', name: 'laugh', category: 'faces' },
      { id: '3', url: '🥰', name: 'love', category: 'faces' },
      { id: '4', url: '😎', name: 'cool', category: 'faces' },
      { id: '5', url: '🤔', name: 'think', category: 'faces' },
      { id: '6', url: '👍', name: 'thumbsup', category: 'gestures' },
      { id: '7', url: '👋', name: 'wave', category: 'gestures' },
      { id: '8', url: '🎉', name: 'party', category: 'objects' },
      { id: '9', url: '🔥', name: 'fire', category: 'objects' },
      { id: '10', url: '💯', name: 'hundred', category: 'objects' },
      { id: '11', url: '❤️', name: 'heart', category: 'hearts' },
      { id: '12', url: '💜', name: 'purple-heart', category: 'hearts' },
    ];
  }

  // User Management
  createUser(username: string, isHost: boolean = false): User {
    const user: User = {
      id: generateUserId(),
      username,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      isHost,
      isOnline: true,
    };
    this.currentUser = user;
    return user;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Room Management
  createRoom(hostName: string): { room: Room; host: User } {
    const host = this.createUser(hostName, true);
    const room: Room = {
      id: generateRoomCode(),
      name: `${hostName}'s Room`,
      hostId: host.id,
      guests: [host],
      createdAt: new Date(),
      isActive: true,
      isIncognito: false,
    };
    this.rooms.set(room.id, room);
    this.messages.set(room.id, []);
    return { room, host };
  }

  joinRoom(roomId: string, guestName: string): { room: Room; guest: User } | null {
    const room = this.rooms.get(roomId);
    if (!room || !room.isActive) return null;

    const guest = this.createUser(guestName, false);
    room.guests.push(guest);
    
    // Simulate getting location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          guest.location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            city: 'Unknown City',
            country: 'Unknown Country',
          };
          this.emit('locationUpdate', { userId: guest.id, location: guest.location });
        },
        () => {
          // Default location if denied
          guest.location = {
            latitude: 0,
            longitude: 0,
            city: 'Unknown',
            country: 'Unknown',
          };
        }
      );
    }

    this.emit('userJoined', { room, user: guest });
    return { room, guest };
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  // Message Management
  sendMessage(roomId: string, content: string, type: Message['type'] = 'text', fileData?: { url: string; name: string; size: number }): Message | null {
    if (!this.currentUser) return null;

    const encryptedContent = type === 'text' ? encryptMessage(content) : content;
    
    const message: Message = {
      id: uuidv4(),
      roomId,
      senderId: this.currentUser.id,
      content: encryptedContent,
      type,
      timestamp: new Date(),
      isEncrypted: type === 'text',
      reactions: [],
      ...(fileData && { fileUrl: fileData.url, fileName: fileData.name, fileSize: fileData.size }),
    };

    const roomMessages = this.messages.get(roomId) || [];
    roomMessages.push(message);
    this.messages.set(roomId, roomMessages);

    this.emit('newMessage', { roomId, message });
    return message;
  }

  getMessages(roomId: string): Message[] {
    return this.messages.get(roomId) || [];
  }

  addReaction(messageId: string, roomId: string, emoji: string): void {
    const messages = this.messages.get(roomId);
    if (!messages || !this.currentUser) return;

    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    if (!message.reactions) message.reactions = [];
    
    const existingReaction = message.reactions.find(
      r => r.userId === this.currentUser!.id && r.emoji === emoji
    );

    if (existingReaction) {
      message.reactions = message.reactions.filter(r => r.id !== existingReaction.id);
    } else {
      message.reactions.push({
        id: uuidv4(),
        emoji,
        userId: this.currentUser.id,
      });
    }

    this.emit('reactionUpdate', { roomId, message });
  }

  // Call Management
  startCall(roomId: string, type: 'voice' | 'video'): Call | null {
    if (!this.currentUser) return null;

    const call: Call = {
      id: uuidv4(),
      roomId,
      type,
      status: 'ringing',
      participants: [this.currentUser.id],
      startedAt: new Date(),
    };

    this.activeCall = call;
    this.emit('incomingCall', { call, caller: this.currentUser });
    return call;
  }

  answerCall(): void {
    if (!this.activeCall) return;
    this.activeCall.status = 'active';
    this.emit('callAnswered', this.activeCall);
  }

  endCall(): void {
    if (!this.activeCall) return;
    this.activeCall.status = 'ended';
    this.activeCall.endedAt = new Date();
    this.emit('callEnded', this.activeCall);
    this.activeCall = null;
  }

  getActiveCall(): Call | null {
    return this.activeCall;
  }

  // Stickers
  getStickers(): Sticker[] {
    return this.stickers;
  }

  // Event System
  on(event: string, callback: (data: unknown) => void): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.push(callback);
    this.listeners.set(event, callbacks);
  }

  off(event: string, callback: (data: unknown) => void): void {
    const callbacks = this.listeners.get(event) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) callbacks.splice(index, 1);
  }

  private emit(event: string, data: unknown): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach(callback => callback(data));
  }

  // Host Features
  getGuestLocation(roomId: string, guestId: string): User['location'] | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    
    const guest = room.guests.find(g => g.id === guestId);
    return guest?.location || null;
  }

  bypassViewMessage(roomId: string, messageId: string): Message | null {
    const messages = this.messages.get(roomId);
    if (!messages) return null;
    return messages.find(m => m.id === messageId) || null;
  }

  // Toggle Incognito Mode
  toggleIncognito(roomId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    room.isIncognito = !room.isIncognito;
    this.emit('incognitoToggled', room);
    return room.isIncognito;
  }
}

export const chatService = new ChatService();

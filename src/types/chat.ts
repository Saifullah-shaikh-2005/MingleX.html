export type PresenceStatus = 'online' | 'away' | 'busy' | 'offline';

export type NavSection = 'chats' | 'contacts' | 'stories' | 'calls' | 'settings';

export type ChatFilter = 'all' | 'unread' | 'groups' | 'direct';

export type WallpaperStyle = 'clean' | 'dots' | 'grid' | 'mist';

export type AccentTheme = 'cobalt' | 'emerald' | 'slate' | 'amber';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar?: string;
  initials: string;
  avatarColor: string;
  status: PresenceStatus;
  lastSeen: string;
  email: string;
  phone: string;
  location: string;
  verified?: boolean;
}

export interface MessageReaction {
  emoji: string;
  userIds: string[];
}

export type MessageKind = 'text' | 'image' | 'file' | 'voice' | 'sticker' | 'call';

export interface MessageAttachment {
  name: string;
  size: string;
  url?: string;
  mimeType?: string;
  durationSec?: number;
  waveform?: number[];
  stickerId?: string;
  stickerLabel?: string;
  callKind?: 'audio' | 'video';
  callDuration?: string;
  callMissed?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  kind: MessageKind;
  text: string;
  timestamp: string;
  dateGroup: string;
  status: 'sent' | 'delivered' | 'read';
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  replyToId?: string;
  reactions: MessageReaction[];
  attachment?: MessageAttachment;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name: string;
  participantIds: string[];
  avatar?: string;
  initials: string;
  avatarColor: string;
  description?: string;
  unreadCount: number;
  pinned: boolean;
  muted: boolean;
  blocked?: boolean;
  wallpaper: WallpaperStyle;
  accent: AccentTheme;
  isTyping?: boolean;
  typingUserName?: string;
}

export interface StoryItem {
  id: string;
  userId: string;
  mediaUrl?: string;
  gradientBg?: string;
  caption: string;
  timestamp: string;
  viewed: boolean;
}

export interface CallRecord {
  id: string;
  participantId: string;
  kind: 'audio' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: string;
  duration: string;
}

export interface PrivacySettings {
  twoFactorEnabled: boolean;
  readReceipts: boolean;
  lastSeenVisibility: 'everyone' | 'contacts' | 'nobody';
  profilePhotoVisibility: 'everyone' | 'contacts' | 'nobody';
  encryptLocalCache: boolean;
  spamFilterLevel: 'standard' | 'strict';
}

export interface NotificationSettings {
  soundEnabled: boolean;
  desktopAlerts: boolean;
  messagePreview: boolean;
  groupMentionsOnly: boolean;
  quietHours: boolean;
}

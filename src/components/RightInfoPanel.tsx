import React, { useState } from 'react';
import {
  Ban,
  Bell,
  BellOff,
  FileText,
  Flag,
  Image as ImageIcon,
  Palette,
  Phone,
  Pin,
  PinOff,
  Trash2,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import {
  AccentTheme,
  Conversation,
  Message,
  UserProfile,
  WallpaperStyle,
} from '../types/chat';
import { Avatar } from './Avatar';

interface RightInfoPanelProps {
  conversation: Conversation | null;
  messages: Message[];
  contacts: UserProfile[];
  currentUser: UserProfile;
  onClose: () => void;
  onToggleMute: (convId: string) => void;
  onTogglePinConv: (convId: string) => void;
  onToggleBlock: (convId: string) => void;
  onClearChat: (convId: string) => void;
  onOpenReport: (convId: string) => void;
  onUpdateCustomization: (
    convId: string,
    updates: { wallpaper?: WallpaperStyle; accent?: AccentTheme }
  ) => void;
  onStartCall: (kind: 'audio' | 'video') => void;
  onOpenLightbox: (url: string, caption?: string) => void;
}

export const RightInfoPanel: React.FC<RightInfoPanelProps> = ({
  conversation,
  messages,
  contacts,
  currentUser,
  onClose,
  onToggleMute,
  onTogglePinConv,
  onToggleBlock,
  onClearChat,
  onOpenReport,
  onUpdateCustomization,
  onStartCall,
  onOpenLightbox,
}) => {
  const [mediaTab, setMediaTab] = useState<'media' | 'files' | 'pinned'>('media');

  if (!conversation) return null;

  const partner =
    conversation.type === 'direct'
      ? contacts.find(
          (c) =>
            c.id !== currentUser.id && conversation.participantIds.includes(c.id)
        )
      : undefined;

  const mediaItems = messages.filter(
    (m) => !m.deleted && m.kind === 'image' && m.attachment?.url
  );
  const fileItems = messages.filter((m) => !m.deleted && m.kind === 'file');
  const pinnedItems = messages.filter((m) => !m.deleted && m.pinned);

  const wallpapers: { id: WallpaperStyle; label: string }[] = [
    { id: 'clean', label: 'Clean' },
    { id: 'dots', label: 'Dots' },
    { id: 'grid', label: 'Grid' },
    { id: 'mist', label: 'Mist' },
  ];

  const accents: { id: AccentTheme; label: string; dot: string }[] = [
    { id: 'cobalt', label: 'Cobalt', dot: 'bg-blue-600' },
    { id: 'emerald', label: 'Emerald', dot: 'bg-emerald-600' },
    { id: 'slate', label: 'Slate', dot: 'bg-slate-700' },
    { id: 'amber', label: 'Amber', dot: 'bg-amber-600' },
  ];

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-[312px] lg:static lg:z-auto lg:w-[310px] shrink-0 h-full bg-white dark:bg-[#0F1624] border-l border-slate-200 dark:border-slate-800/90 flex flex-col shadow-xl lg:shadow-none">
      {/* Header */}
      <div className="h-[68px] shrink-0 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/90">
        <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
          {conversation.type === 'group' ? 'Group Details' : 'Contact Info'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details panel"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto chat-scroll divide-y divide-slate-100 dark:divide-slate-800/80">
        {/* Profile Summary */}
        <div className="p-5 flex flex-col items-center text-center">
          <Avatar
            src={conversation.avatar || partner?.avatar}
            name={conversation.name}
            initials={conversation.initials}
            colorClass={conversation.avatarColor}
            size="xl"
            status={partner?.status}
            showStatus={conversation.type === 'direct'}
            isGroup={conversation.type === 'group'}
          />
          <h4 className="mt-3 text-base font-display font-bold text-slate-900 dark:text-white">
            {conversation.name}
          </h4>
          {partner ? (
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>{partner.username}</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>{partner.location}</span>
            </div>
          ) : (
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {conversation.participantIds.length} participants
            </div>
          )}

          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {partner?.bio || conversation.description || 'Connected on CONNECT.'}
          </p>

          {/* Quick Action Buttons */}
          <div className="mt-4 grid grid-cols-4 gap-2 w-full">
            <button
              type="button"
              onClick={() => onStartCall('audio')}
              disabled={conversation.blocked}
              className="flex flex-col items-center gap-1 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium disabled:opacity-40 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Audio</span>
            </button>
            <button
              type="button"
              onClick={() => onStartCall('video')}
              disabled={conversation.blocked}
              className="flex flex-col items-center gap-1 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium disabled:opacity-40 transition-colors"
            >
              <Video className="w-4 h-4" />
              <span>Video</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleMute(conversation.id)}
              className="flex flex-col items-center gap-1 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium transition-colors"
            >
              {conversation.muted ? (
                <BellOff className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              <span>{conversation.muted ? 'Muted' : 'Mute'}</span>
            </button>
            <button
              type="button"
              onClick={() => onTogglePinConv(conversation.id)}
              className="flex flex-col items-center gap-1 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium transition-colors"
            >
              {conversation.pinned ? (
                <PinOff className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              ) : (
                <Pin className="w-4 h-4" />
              )}
              <span>{conversation.pinned ? 'Unpin' : 'Pin'}</span>
            </button>
          </div>
        </div>

        {/* Contact Info / Group Members */}
        {partner ? (
          <div className="p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Email</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                {partner.email}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Phone</span>
              <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                {partner.phone}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <h5 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
              Members
            </h5>
            <div className="space-y-2">
              {conversation.participantIds.map((pid) => {
                const member =
                  pid === currentUser.id
                    ? currentUser
                    : contacts.find((c) => c.id === pid);
                if (!member) return null;
                return (
                  <div key={member.id} className="flex items-center gap-2.5">
                    <Avatar
                      src={member.avatar}
                      name={member.name}
                      initials={member.initials}
                      colorClass={member.avatarColor}
                      size="xs"
                      status={member.status}
                      showStatus
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {member.id === currentUser.id
                          ? `${member.name} (You)`
                          : member.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {member.username}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Chat Customization */}
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Palette className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Chat Appearance</span>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              Canvas Wallpaper
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70">
              {wallpapers.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() =>
                    onUpdateCustomization(conversation.id, { wallpaper: wp.id })
                  }
                  className={`py-1 px-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                    conversation.wallpaper === wp.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {wp.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              Bubble Accent
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {accents.map((ac) => (
                <button
                  key={ac.id}
                  type="button"
                  onClick={() =>
                    onUpdateCustomization(conversation.id, { accent: ac.id })
                  }
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-colors ${
                    conversation.accent === ac.id
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${ac.dot}`} />
                  <span>{ac.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shared Media, Files & Pinned */}
        <div className="p-4">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70 mb-3">
            <button
              type="button"
              onClick={() => setMediaTab('media')}
              className={`py-1 rounded-lg text-[11px] font-medium transition-colors ${
                mediaTab === 'media'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Media ({mediaItems.length})
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('files')}
              className={`py-1 rounded-lg text-[11px] font-medium transition-colors ${
                mediaTab === 'files'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Files ({fileItems.length})
            </button>
            <button
              type="button"
              onClick={() => setMediaTab('pinned')}
              className={`py-1 rounded-lg text-[11px] font-medium transition-colors ${
                mediaTab === 'pinned'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Pinned ({pinnedItems.length})
            </button>
          </div>

          {mediaTab === 'media' && (
            <>
              {mediaItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <ImageIcon className="w-5 h-5 mx-auto mb-1 opacity-60" />
                  No shared photos yet
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-1.5">
                  {mediaItems.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        onOpenLightbox(m.attachment!.url!, m.text || m.attachment!.name)
                      }
                      className="aspect-square rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 hover:opacity-90 transition-opacity"
                    >
                      <img
                        src={m.attachment!.url}
                        alt={m.attachment!.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {mediaTab === 'files' && (
            <div className="space-y-2">
              {fileItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <FileText className="w-5 h-5 mx-auto mb-1 opacity-60" />
                  No shared documents
                </div>
              ) : (
                fileItems.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800"
                  >
                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                        {m.attachment?.name}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-400">
                        {m.attachment?.size} · {m.timestamp}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {mediaTab === 'pinned' && (
            <div className="space-y-2">
              {pinnedItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <Pin className="w-5 h-5 mx-auto mb-1 opacity-60" />
                  No pinned messages
                </div>
              ) : (
                pinnedItems.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <p className="line-clamp-2">
                      {m.text || m.attachment?.name}
                    </p>
                    <span className="text-[10px] font-mono tabular-nums text-slate-400 mt-1 block">
                      {m.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Privacy & Safety Actions */}
        <div className="p-4 space-y-1.5">
          {conversation.type === 'direct' && (
            <button
              type="button"
              onClick={() => onToggleBlock(conversation.id)}
              className={`w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium transition-colors ${
                conversation.blocked
                  ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10'
                  : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10'
              }`}
            >
              {conversation.blocked ? (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Unblock {conversation.name}</span>
                </>
              ) : (
                <>
                  <Ban className="w-4 h-4" />
                  <span>Block {conversation.name}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenReport(conversation.id)}
            className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
          >
            <Flag className="w-4 h-4" />
            <span>Report User or Content</span>
          </button>

          <button
            type="button"
            onClick={() => onClearChat(conversation.id)}
            className="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Conversation History</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

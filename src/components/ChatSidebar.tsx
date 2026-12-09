import React from 'react';
import {
  Check,
  CheckCheck,
  Mic,
  Paperclip,
  Pin,
  Plus,
  Search,
  VolumeX,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import {
  ChatFilter,
  Conversation,
  Message,
  StoryItem,
  UserProfile,
} from '../types/chat';
import { Avatar } from './Avatar';

interface ChatSidebarProps {
  conversations: Conversation[];
  messagesByConv: Record<string, Message[]>;
  contacts: UserProfile[];
  currentUser: UserProfile;
  stories: StoryItem[];
  activeConversationId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filter: ChatFilter;
  onFilterChange: (filter: ChatFilter) => void;
  onSelectConversation: (id: string) => void;
  onOpenNewChat: () => void;
  onOpenStory: (storyId: string) => void;
  onOpenAddStory: () => void;
  onOpenAccount: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  messagesByConv,
  contacts,
  currentUser,
  stories,
  activeConversationId,
  searchQuery,
  onSearchChange,
  filter,
  onFilterChange,
  onSelectConversation,
  onOpenNewChat,
  onOpenStory,
  onOpenAddStory,
  onOpenAccount,
  isDark,
  onToggleTheme,
}) => {
  const getContact = (id: string) => contacts.find((c) => c.id === id);

  const getDirectPartner = (conv: Conversation) => {
    if (conv.type !== 'direct') return undefined;
    const partnerId = conv.participantIds.find((id) => id !== currentUser.id);
    return partnerId ? getContact(partnerId) : undefined;
  };

  const filteredConversations = conversations
    .filter((conv) => {
      if (filter === 'unread' && conv.unreadCount === 0) return false;
      if (filter === 'groups' && conv.type !== 'group') return false;
      if (filter === 'direct' && conv.type !== 'direct') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const nameMatch = conv.name.toLowerCase().includes(q);
      const msgs = messagesByConv[conv.id] || [];
      const msgMatch = msgs.some(
        (m) => !m.deleted && m.text.toLowerCase().includes(q)
      );
      return nameMatch || msgMatch;
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return 0;
    });

  const unreadTotal = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <aside className="w-full md:w-[332px] lg:w-[348px] shrink-0 h-full flex flex-col bg-white dark:bg-[#0F1624] border-r border-slate-200 dark:border-slate-800/90">
      {/* Sidebar Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              CONNECT
            </h1>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              {unreadTotal > 0 ? `${unreadTotal} unread` : 'All caught up'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            className="md:hidden rounded-full"
            aria-label="Your profile"
          >
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              initials={currentUser.initials}
              size="xs"
              status={currentUser.status}
              showStatus
            />
          </button>
          <button
            type="button"
            onClick={onOpenNewChat}
            title="New message or group"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-3">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations or messages..."
            aria-label="Search conversations or messages"
            className="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-transparent focus:border-blue-500/60 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Stories & Status Strip */}
      <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3 overflow-x-auto chat-scroll pb-1">
          <button
            type="button"
            onClick={onOpenAddStory}
            className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
          >
            <div className="relative w-12 h-12 rounded-full p-[2px] border border-dashed border-slate-300 dark:border-slate-600 group-hover:border-blue-500 transition-colors flex items-center justify-center">
              <Avatar
                src={currentUser.avatar}
                name={currentUser.name}
                initials={currentUser.initials}
                colorClass={currentUser.avatarColor}
                size="md"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center ring-2 ring-white dark:ring-[#0F1624]">
                <Plus className="w-3 h-3" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 max-w-[54px] truncate">
              Your Story
            </span>
          </button>

          {stories.map((story) => {
            const author =
              story.userId === currentUser.id
                ? currentUser
                : getContact(story.userId);
            if (!author) return null;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => onOpenStory(story.id)}
                className="flex flex-col items-center gap-1.5 shrink-0 group focus-visible:outline-none"
              >
                <div
                  className={`p-[2px] rounded-full transition-transform group-hover:scale-105 ${
                    story.viewed
                      ? 'bg-slate-200 dark:bg-slate-700'
                      : 'bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-400'
                  }`}
                >
                  <div className="p-[2px] rounded-full bg-white dark:bg-[#0F1624]">
                    <Avatar
                      src={author.avatar}
                      name={author.name}
                      initials={author.initials}
                      colorClass={author.avatarColor}
                      size="md"
                    />
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[56px] truncate">
                  {author.id === currentUser.id ? 'You' : author.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <div
          role="tablist"
          aria-label="Filter conversations"
          className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'groups', label: 'Groups' },
              { id: 'direct', label: 'Direct' },
            ] as { id: ChatFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto chat-scroll divide-y divide-slate-100/80 dark:divide-slate-800/50 pb-16 md:pb-2">
        {filteredConversations.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No matching conversations
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try clearing your search filter or start a fresh chat.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onFilterChange('all');
              }}
              className="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isSelected = conv.id === activeConversationId;
            const partner = getDirectPartner(conv);
            const msgs = messagesByConv[conv.id] || [];
            const lastMsg = msgs[msgs.length - 1];

            let previewText = 'No messages yet';
            if (conv.isTyping) {
              previewText = conv.type === 'group' && conv.typingUserName
                ? `${conv.typingUserName} is typing...`
                : 'Typing...';
            } else if (lastMsg) {
              if (lastMsg.deleted) {
                previewText = 'Message deleted';
              } else if (lastMsg.kind === 'image') {
                previewText = lastMsg.text ? `Photo: ${lastMsg.text}` : 'Shared a photo';
              } else if (lastMsg.kind === 'file') {
                previewText = lastMsg.attachment?.name || 'Shared a file';
              } else if (lastMsg.kind === 'voice') {
                previewText = `Voice note (${lastMsg.attachment?.durationSec || 0}s)`;
              } else if (lastMsg.kind === 'sticker') {
                previewText = `Sticker · ${lastMsg.attachment?.stickerLabel || 'Reaction'}`;
              } else if (lastMsg.kind === 'call') {
                previewText = `${lastMsg.attachment?.callKind === 'video' ? 'Video' : 'Audio'} call · ${lastMsg.attachment?.callDuration || ''}`;
              } else {
                const senderPrefix =
                  conv.type === 'group' && lastMsg.senderId !== currentUser.id
                    ? `${getContact(lastMsg.senderId)?.name.split(' ')[0] || 'Member'}: `
                    : lastMsg.senderId === currentUser.id
                    ? 'You: '
                    : '';
                previewText = `${senderPrefix}${lastMsg.text}`;
              }
            }

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors focus-visible:outline-none focus-visible:bg-blue-50/70 dark:focus-visible:bg-slate-800/70 ${
                  isSelected
                    ? 'bg-blue-50/80 dark:bg-blue-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <Avatar
                  src={conv.avatar || partner?.avatar}
                  name={conv.name}
                  initials={conv.initials}
                  colorClass={conv.avatarColor}
                  size="md"
                  status={partner?.status}
                  showStatus={conv.type === 'direct'}
                  isGroup={conv.type === 'group'}
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-sm font-semibold truncate ${
                          isSelected
                            ? 'text-blue-700 dark:text-blue-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {conv.name}
                      </span>
                      {conv.muted && (
                        <VolumeX
                          className="w-3.5 h-3.5 text-slate-400 shrink-0"
                          aria-label="Muted"
                        />
                      )}
                      {conv.pinned && (
                        <Pin
                          className="w-3 h-3 text-slate-400 shrink-0"
                          aria-label="Pinned"
                        />
                      )}
                    </div>

                    <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                      {lastMsg?.timestamp || ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <div className="flex items-center gap-1 min-w-0">
                      {lastMsg &&
                        lastMsg.senderId === currentUser.id &&
                        !conv.isTyping &&
                        !lastMsg.deleted && (
                          <span className="shrink-0 text-slate-400 dark:text-slate-500">
                            {lastMsg.status === 'read' ? (
                              <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                            ) : lastMsg.status === 'delivered' ? (
                              <CheckCheck className="w-3.5 h-3.5" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                          </span>
                        )}

                      {!conv.isTyping && lastMsg?.kind === 'voice' && (
                        <Mic className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      )}
                      {!conv.isTyping && lastMsg?.kind === 'image' && (
                        <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      {!conv.isTyping && lastMsg?.kind === 'file' && (
                        <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}

                      <p
                        className={`text-xs truncate ${
                          conv.isTyping
                            ? 'text-blue-600 dark:text-blue-400 font-medium'
                            : conv.unreadCount > 0
                            ? 'text-slate-800 dark:text-slate-200 font-medium'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {previewText}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-blue-600 text-white text-[11px] font-mono font-semibold tabular-nums flex items-center justify-center shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};

import { useCallback, useEffect, useState } from 'react';
import {
  CURRENT_USER_DEFAULT,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PRIVACY,
  INITIAL_CALLS,
  INITIAL_CONTACTS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_STORIES,
  SIMULATED_REPLIES,
} from './data/initialData';
import {
  AccentTheme,
  CallRecord,
  ChatFilter,
  Conversation,
  Message,
  NavSection,
  NotificationSettings,
  PrivacySettings,
  StoryItem,
  UserProfile,
  WallpaperStyle,
} from './types/chat';
import { NavRail } from './components/NavRail';
import { ChatSidebar } from './components/ChatSidebar';
import { MessageArea } from './components/MessageArea';
import { RightInfoPanel } from './components/RightInfoPanel';
import {
  AccountModal,
  AddStoryModal,
  AuthScreen,
  CallModal,
  LightboxModal,
  NewChatModal,
  ReportModal,
  StoryViewerModal,
} from './components/Modals';
import {
  CallsView,
  ContactsView,
  SettingsView,
  StoriesView,
} from './components/DirectoryViews';

const STORAGE_KEY = 'connect_messaging_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  isDark: boolean;
  currentUser: UserProfile;
  contacts: UserProfile[];
  conversations: Conversation[];
  messagesByConv: Record<string, Message[]>;
  stories: StoryItem[];
  calls: CallRecord[];
  privacy: PrivacySettings;
  notifications: NotificationSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        isDark: parsed.isDark ?? false,
        currentUser: parsed.currentUser ?? CURRENT_USER_DEFAULT,
        contacts: parsed.contacts ?? INITIAL_CONTACTS,
        conversations: parsed.conversations ?? INITIAL_CONVERSATIONS,
        messagesByConv: parsed.messagesByConv ?? INITIAL_MESSAGES,
        stories: parsed.stories ?? INITIAL_STORIES,
        calls: parsed.calls ?? INITIAL_CALLS,
        privacy: parsed.privacy ?? DEFAULT_PRIVACY,
        notifications: parsed.notifications ?? DEFAULT_NOTIFICATIONS,
      };
    }
  } catch {
    // fallback to defaults
  }

  return {
    isAuthenticated: true,
    isDark: false,
    currentUser: CURRENT_USER_DEFAULT,
    contacts: INITIAL_CONTACTS,
    conversations: INITIAL_CONVERSATIONS,
    messagesByConv: INITIAL_MESSAGES,
    stories: INITIAL_STORIES,
    calls: INITIAL_CALLS,
    privacy: DEFAULT_PRIVACY,
    notifications: DEFAULT_NOTIFICATIONS,
  };
}

function formatNowTime(): string {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [isDark, setIsDark] = useState(initial.isDark);
  const [currentUser, setCurrentUser] = useState<UserProfile>(initial.currentUser);
  const [contacts, setContacts] = useState<UserProfile[]>(initial.contacts);
  const [conversations, setConversations] = useState<Conversation[]>(
    initial.conversations
  );
  const [messagesByConv, setMessagesByConv] = useState<Record<string, Message[]>>(
    initial.messagesByConv
  );
  const [stories, setStories] = useState<StoryItem[]>(initial.stories);
  const [calls, setCalls] = useState<CallRecord[]>(initial.calls);
  const [privacy, setPrivacy] = useState<PrivacySettings>(initial.privacy);
  const [notifications, setNotifications] = useState<NotificationSettings>(
    initial.notifications
  );

  // Navigation & Active UI State
  const [activeSection, setActiveSection] = useState<NavSection>('chats');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initial.conversations[0]?.id ?? null
  );
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<ChatFilter>('all');

  // Modals
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [showAddStory, setShowAddStory] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [reportConvId, setReportConvId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(
    null
  );
  const [activeCall, setActiveCall] = useState<{
    conversationId?: string;
    participantId: string;
    participantName: string;
    participantAvatar?: string;
    participantInitials: string;
    participantColor: string;
    kind: 'audio' | 'video';
  } | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Sync `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Persist to localStorage (strip transient typing flags & blob URLs aren't persisted cleanly across reloads)
  useEffect(() => {
    try {
      const cleanConversations = conversations.map((c) => ({
        ...c,
        isTyping: false,
        typingUserName: undefined,
      }));
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated,
          isDark,
          currentUser,
          contacts,
          conversations: cleanConversations,
          messagesByConv,
          stories,
          calls,
          privacy,
          notifications,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    isAuthenticated,
    isDark,
    currentUser,
    contacts,
    conversations,
    messagesByConv,
    stories,
    calls,
    privacy,
    notifications,
  ]);

  const playSubtleTone = useCallback(() => {
    if (!notifications.soundEnabled || notifications.quietHours) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // ignore audio context restrictions
    }
  }, [notifications.soundEnabled, notifications.quietHours]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const totalUnread = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  const selectConversation = (convId: string) => {
    setActiveConversationId(convId);
    setActiveSection('chats');
    setMobileShowChat(true);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendMessage = (
    text: string,
    options?: {
      kind?: Message['kind'];
      replyToId?: string;
      attachment?: Message['attachment'];
      targetConvId?: string;
    }
  ) => {
    const convId = options?.targetConvId || activeConversationId;
    if (!convId) return;
    const conv = conversations.find((c) => c.id === convId);
    if (!conv || conv.blocked) return;

    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newMsg: Message = {
      id: msgId,
      conversationId: convId,
      senderId: currentUser.id,
      kind: options?.kind || 'text',
      text,
      timestamp: formatNowTime(),
      dateGroup: 'Today',
      status: 'sent',
      replyToId: options?.replyToId,
      reactions: [],
      attachment: options?.attachment,
    };

    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: [...(prev[convId] || []), newMsg],
    }));

    // Real-time delivery & read receipt progression
    window.setTimeout(() => {
      setMessagesByConv((prev) => ({
        ...prev,
        [convId]: (prev[convId] || []).map((m) =>
          m.id === msgId ? { ...m, status: 'delivered' } : m
        ),
      }));
    }, 450);

    window.setTimeout(() => {
      setMessagesByConv((prev) => ({
        ...prev,
        [convId]: (prev[convId] || []).map((m) =>
          m.id === msgId
            ? { ...m, status: privacy.readReceipts ? 'read' : 'delivered' }
            : m
        ),
      }));
    }, 1050);

    // Simulated contact typing & reply for interactive feel
    const partnerIds = conv.participantIds.filter((id) => id !== currentUser.id);
    if (partnerIds.length > 0 && options?.kind !== 'call') {
      const responderId =
        partnerIds[Math.floor(Math.random() * partnerIds.length)];
      const responder = contacts.find((c) => c.id === responderId);

      window.setTimeout(() => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  isTyping: true,
                  typingUserName: responder?.name.split(' ')[0],
                }
              : c
          )
        );
      }, 800);

      window.setTimeout(() => {
        const pool = SIMULATED_REPLIES[responderId] || [
          'Got your message — looks great!',
          'Thanks for sharing that update.',
        ];
        const replyLine = pool[Math.floor(Math.random() * pool.length)];
        const incoming: Message = {
          id: `reply-${Date.now()}`,
          conversationId: convId,
          senderId: responderId,
          kind: 'text',
          text: replyLine,
          timestamp: formatNowTime(),
          dateGroup: 'Today',
          status: 'read',
          reactions: [],
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  isTyping: false,
                  typingUserName: undefined,
                  unreadCount:
                    activeConversationId === convId && activeSection === 'chats'
                      ? 0
                      : c.unreadCount + 1,
                }
              : c
          )
        );

        setMessagesByConv((prev) => ({
          ...prev,
          [convId]: [...(prev[convId] || []), incoming],
        }));

        if (!conv.muted) {
          playSubtleTone();
          if (
            notifications.messagePreview &&
            (activeConversationId !== convId || activeSection !== 'chats')
          ) {
            notify(`${responder?.name || conv.name}: ${replyLine}`);
          }
        }
      }, 2200);
    }
  };

  const handleEditMessage = (messageId: string, newText: string) => {
    if (!activeConversationId) return;
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: (prev[activeConversationId] || []).map((m) =>
        m.id === messageId ? { ...m, text: newText, edited: true } : m
      ),
    }));
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeConversationId) return;
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: (prev[activeConversationId] || []).map((m) =>
        m.id === messageId ? { ...m, deleted: true, pinned: false } : m
      ),
    }));
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!activeConversationId) return;
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: (prev[activeConversationId] || []).map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        if (existing) {
          const hasMe = existing.userIds.includes(currentUser.id);
          const nextUsers = hasMe
            ? existing.userIds.filter((id) => id !== currentUser.id)
            : [...existing.userIds, currentUser.id];
          return {
            ...m,
            reactions:
              nextUsers.length === 0
                ? m.reactions.filter((r) => r.emoji !== emoji)
                : m.reactions.map((r) =>
                    r.emoji === emoji ? { ...r, userIds: nextUsers } : r
                  ),
          };
        }
        return {
          ...m,
          reactions: [
            ...m.reactions,
            { emoji, userIds: [currentUser.id] },
          ],
        };
      }),
    }));
  };

  const handleTogglePinMessage = (messageId: string) => {
    if (!activeConversationId) return;
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: (prev[activeConversationId] || []).map((m) =>
        m.id === messageId ? { ...m, pinned: !m.pinned } : m
      ),
    }));
  };

  const handleStartDirectChat = (contactId: string) => {
    const existing = conversations.find(
      (c) =>
        c.type === 'direct' &&
        c.participantIds.includes(contactId) &&
        c.participantIds.includes(currentUser.id)
    );
    if (existing) {
      selectConversation(existing.id);
      return;
    }

    const contact = contacts.find((c) => c.id === contactId);
    if (!contact) return;

    const newConv: Conversation = {
      id: `conv-${contact.id}-${Date.now()}`,
      type: 'direct',
      name: contact.name,
      participantIds: [currentUser.id, contact.id],
      avatar: contact.avatar,
      initials: contact.initials,
      avatarColor: contact.avatarColor,
      unreadCount: 0,
      pinned: false,
      muted: false,
      blocked: false,
      wallpaper: 'clean',
      accent: 'cobalt',
    };

    setConversations((prev) => [newConv, ...prev]);
    setMessagesByConv((prev) => ({ ...prev, [newConv.id]: [] }));
    selectConversation(newConv.id);
  };

  const handleCreateGroup = (name: string, memberIds: string[]) => {
    const initials = name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const newConv: Conversation = {
      id: `conv-group-${Date.now()}`,
      type: 'group',
      name,
      participantIds: [currentUser.id, ...memberIds],
      initials: initials || 'GR',
      avatarColor: 'bg-blue-700 text-white',
      description: 'Created on CONNECT.',
      unreadCount: 0,
      pinned: false,
      muted: false,
      wallpaper: 'dots',
      accent: 'cobalt',
    };
    setConversations((prev) => [newConv, ...prev]);
    setMessagesByConv((prev) => ({
      ...prev,
      [newConv.id]: [
        {
          id: `sys-${Date.now()}`,
          conversationId: newConv.id,
          senderId: currentUser.id,
          kind: 'text',
          text: `Created group "${name}". Say hello to everyone!`,
          timestamp: formatNowTime(),
          dateGroup: 'Today',
          status: 'read',
          reactions: [],
        },
      ],
    }));
    selectConversation(newConv.id);
  };

  const handleStartCallForConversation = (kind: 'audio' | 'video') => {
    if (!activeConversation) return;
    const partnerId =
      activeConversation.participantIds.find((id) => id !== currentUser.id) ||
      activeConversation.id;
    const partner = contacts.find((c) => c.id === partnerId);
    setActiveCall({
      conversationId: activeConversation.id,
      participantId: partner?.id || partnerId,
      participantName: activeConversation.name,
      participantAvatar: activeConversation.avatar || partner?.avatar,
      participantInitials: activeConversation.initials,
      participantColor: activeConversation.avatarColor,
      kind,
    });
  };

  const handleStartCallForContact = (
    contactId: string,
    kind: 'audio' | 'video'
  ) => {
    const contact = contacts.find((c) => c.id === contactId);
    if (!contact) return;
    const existingConv = conversations.find(
      (c) => c.type === 'direct' && c.participantIds.includes(contactId)
    );
    setActiveCall({
      conversationId: existingConv?.id,
      participantId: contact.id,
      participantName: contact.name,
      participantAvatar: contact.avatar,
      participantInitials: contact.initials,
      participantColor: contact.avatarColor,
      kind,
    });
  };

  const handleEndCall = (durationSec: number) => {
    if (!activeCall) return;
    const m = Math.floor(durationSec / 60);
    const s = durationSec % 60;
    const durStr =
      durationSec > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : 'Cancelled';

    const newCall: CallRecord = {
      id: `call-${Date.now()}`,
      participantId: activeCall.participantId,
      kind: activeCall.kind,
      direction: 'outgoing',
      timestamp: `Today, ${formatNowTime()}`,
      duration: durStr,
    };
    setCalls((prev) => [newCall, ...prev]);

    if (activeCall.conversationId) {
      const callMsg: Message = {
        id: `callmsg-${Date.now()}`,
        conversationId: activeCall.conversationId,
        senderId: currentUser.id,
        kind: 'call',
        text: `${activeCall.kind === 'video' ? 'Video' : 'Audio'} call`,
        timestamp: formatNowTime(),
        dateGroup: 'Today',
        status: 'read',
        reactions: [],
        attachment: {
          name: 'Call',
          size: '',
          callKind: activeCall.kind,
          callDuration: durStr,
        },
      };
      setMessagesByConv((prev) => ({
        ...prev,
        [activeCall.conversationId!]: [
          ...(prev[activeCall.conversationId!] || []),
          callMsg,
        ],
      }));
    }

    setActiveCall(null);
  };

  const handleMarkStoryViewed = useCallback((storyId: string) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, viewed: true } : s))
    );
  }, []);

  const handleReplyToStory = (userId: string, text: string) => {
    let conv = conversations.find(
      (c) => c.type === 'direct' && c.participantIds.includes(userId)
    );
    if (!conv) {
      handleStartDirectChat(userId);
      return;
    }
    selectConversation(conv.id);
    handleSendMessage(`Replied to story: ${text}`, {
      kind: 'text',
      targetConvId: conv.id,
    });
  };

  const handlePublishStory = (
    caption: string,
    gradientBg: string,
    mediaUrl?: string
  ) => {
    const newStory: StoryItem = {
      id: `st-${Date.now()}`,
      userId: currentUser.id,
      caption,
      gradientBg,
      mediaUrl,
      timestamp: 'Just now',
      viewed: false,
    };
    setStories((prev) => [newStory, ...prev]);
    notify('Your status story was published');
  };

  const handleUpdateCustomization = (
    convId: string,
    updates: { wallpaper?: WallpaperStyle; accent?: AccentTheme }
  ) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, ...updates } : c))
    );
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentUser(CURRENT_USER_DEFAULT);
    setContacts(INITIAL_CONTACTS);
    setConversations(INITIAL_CONVERSATIONS);
    setMessagesByConv(INITIAL_MESSAGES);
    setStories(INITIAL_STORIES);
    setCalls(INITIAL_CALLS);
    setPrivacy(DEFAULT_PRIVACY);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setActiveConversationId(INITIAL_CONVERSATIONS[0].id);
    setActiveSection('chats');
    notify('Workspace restored to default conversations');
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onAuthenticate={({ name, email, username }) => {
          const initials = name
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          setCurrentUser((prev) => ({
            ...prev,
            name,
            email,
            username,
            initials: initials || 'U',
          }));
          setIsAuthenticated(true);
          notify(`Welcome back, ${name}`);
        }}
      />
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100">
      {/* Left Navigation Rail */}
      <NavRail
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec !== 'chats') setMobileShowChat(false);
        }}
        totalUnread={totalUnread}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        currentUser={currentUser}
        onOpenAccount={() => setShowAccountModal(true)}
      />

      {/* Main Content Area by Active Navigation Section */}
      {activeSection === 'chats' && (
        <div className="flex-1 flex h-full min-w-0">
          <div
            className={`${
              mobileShowChat ? 'hidden md:flex' : 'flex'
            } w-full md:w-auto h-full`}
          >
            <ChatSidebar
              conversations={conversations}
              messagesByConv={messagesByConv}
              contacts={contacts}
              currentUser={currentUser}
              stories={stories}
              activeConversationId={activeConversationId}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filter={chatFilter}
              onFilterChange={setChatFilter}
              onSelectConversation={selectConversation}
              onOpenNewChat={() => setShowNewChat(true)}
              onOpenStory={(sid) => setActiveStoryId(sid)}
              onOpenAddStory={() => setShowAddStory(true)}
              onOpenAccount={() => setShowAccountModal(true)}
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
            />
          </div>

          <div
            className={`${
              mobileShowChat ? 'flex' : 'hidden md:flex'
            } flex-1 h-full min-w-0`}
          >
            <MessageArea
              conversation={activeConversation}
              messages={
                activeConversationId
                  ? messagesByConv[activeConversationId] || []
                  : []
              }
              contacts={contacts}
              currentUser={currentUser}
              showRightPanel={showRightPanel}
              onToggleRightPanel={() => setShowRightPanel((v) => !v)}
              onBackMobile={() => setMobileShowChat(false)}
              onSendMessage={handleSendMessage}
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onToggleReaction={handleToggleReaction}
              onTogglePinMessage={handleTogglePinMessage}
              onStartCall={handleStartCallForConversation}
              onUnblockConversation={(cid) => {
                setConversations((prev) =>
                  prev.map((c) => (c.id === cid ? { ...c, blocked: false } : c))
                );
                notify('Contact unblocked');
              }}
              onOpenLightbox={(url, caption) => setLightbox({ url, caption })}
              onNotify={notify}
            />

            {showRightPanel && activeConversation && (
              <RightInfoPanel
                conversation={activeConversation}
                messages={messagesByConv[activeConversation.id] || []}
                contacts={contacts}
                currentUser={currentUser}
                onClose={() => setShowRightPanel(false)}
                onToggleMute={(cid) => {
                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id === cid ? { ...c, muted: !c.muted } : c
                    )
                  );
                }}
                onTogglePinConv={(cid) => {
                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id === cid ? { ...c, pinned: !c.pinned } : c
                    )
                  );
                }}
                onToggleBlock={(cid) => {
                  setConversations((prev) =>
                    prev.map((c) =>
                      c.id === cid ? { ...c, blocked: !c.blocked } : c
                    )
                  );
                  notify(
                    activeConversation.blocked
                      ? 'Contact unblocked'
                      : 'Contact blocked'
                  );
                }}
                onClearChat={(cid) => {
                  setMessagesByConv((prev) => ({ ...prev, [cid]: [] }));
                  notify('Conversation history cleared');
                }}
                onOpenReport={(cid) => setReportConvId(cid)}
                onUpdateCustomization={handleUpdateCustomization}
                onStartCall={handleStartCallForConversation}
                onOpenLightbox={(url, caption) => setLightbox({ url, caption })}
              />
            )}
          </div>
        </div>
      )}

      {activeSection === 'contacts' && (
        <ContactsView
          contacts={contacts}
          onStartChat={handleStartDirectChat}
          onStartCall={handleStartCallForContact}
          onAddContact={(c) => {
            setContacts((prev) => [c, ...prev]);
            notify(`${c.name} added to contacts`);
          }}
        />
      )}

      {activeSection === 'stories' && (
        <StoriesView
          stories={stories}
          contacts={contacts}
          currentUser={currentUser}
          onOpenStory={(sid) => setActiveStoryId(sid)}
          onOpenAddStory={() => setShowAddStory(true)}
        />
      )}

      {activeSection === 'calls' && (
        <CallsView
          calls={calls}
          contacts={contacts}
          onStartCall={handleStartCallForContact}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsView
          privacy={privacy}
          notifications={notifications}
          blockedConversations={conversations.filter((c) => c.blocked)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onUpdatePrivacy={(u) => setPrivacy((p) => ({ ...p, ...u }))}
          onUpdateNotifications={(u) =>
            setNotifications((n) => ({ ...n, ...u }))
          }
          onUnblock={(cid) => {
            setConversations((prev) =>
              prev.map((c) => (c.id === cid ? { ...c, blocked: false } : c))
            );
            notify('Contact unblocked');
          }}
          onOpenAccount={() => setShowAccountModal(true)}
          onResetDemoData={handleResetDemo}
        />
      )}

      {/* Modals */}
      {activeStoryId && (
        <StoryViewerModal
          stories={stories}
          initialStoryId={activeStoryId}
          contacts={contacts}
          currentUser={currentUser}
          onClose={() => setActiveStoryId(null)}
          onMarkViewed={handleMarkStoryViewed}
          onReplyToStory={handleReplyToStory}
        />
      )}

      {showAddStory && (
        <AddStoryModal
          onClose={() => setShowAddStory(false)}
          onPublishStory={handlePublishStory}
        />
      )}

      {showNewChat && (
        <NewChatModal
          contacts={contacts}
          onClose={() => setShowNewChat(false)}
          onStartDirectChat={handleStartDirectChat}
          onCreateGroup={handleCreateGroup}
        />
      )}

      {showAccountModal && (
        <AccountModal
          user={currentUser}
          onClose={() => setShowAccountModal(false)}
          onUpdateProfile={(updates) => {
            setCurrentUser((prev) => ({ ...prev, ...updates }));
            notify('Profile updated');
          }}
          onSignOut={() => {
            setShowAccountModal(false);
            setIsAuthenticated(false);
          }}
          onDeleteAccount={() => {
            setShowAccountModal(false);
            handleResetDemo();
            setIsAuthenticated(false);
          }}
        />
      )}

      {reportConvId && (
        <ReportModal
          targetName={
            conversations.find((c) => c.id === reportConvId)?.name || 'User'
          }
          onClose={() => setReportConvId(null)}
          onSubmitReport={(reason) => {
            notify(`Report submitted (${reason}). Thank you for keeping CONNECT safe.`);
          }}
        />
      )}

      {activeCall && (
        <CallModal
          participantName={activeCall.participantName}
          participantAvatar={activeCall.participantAvatar}
          participantInitials={activeCall.participantInitials}
          participantColor={activeCall.participantColor}
          kind={activeCall.kind}
          onEndCall={handleEndCall}
        />
      )}

      {lightbox && (
        <LightboxModal
          url={lightbox.url}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-lg max-w-xs truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

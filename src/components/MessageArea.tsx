import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  CornerUpLeft,
  Download,
  FileText,
  Image as ImageIcon,
  Info,
  Mic,
  Paperclip,
  Pause,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Play,
  Search,
  Send,
  ShieldAlert,
  Smile,
  Square,
  Sticker,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  AccentTheme,
  Conversation,
  Message,
  UserProfile,
} from '../types/chat';
import { QUICK_EMOJIS, STICKER_PACK } from '../data/initialData';
import { Avatar } from './Avatar';

interface MessageAreaProps {
  conversation: Conversation | null;
  messages: Message[];
  contacts: UserProfile[];
  currentUser: UserProfile;
  showRightPanel: boolean;
  onToggleRightPanel: () => void;
  onBackMobile: () => void;
  onSendMessage: (
    text: string,
    options?: {
      kind?: Message['kind'];
      replyToId?: string;
      attachment?: Message['attachment'];
    }
  ) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onTogglePinMessage: (messageId: string) => void;
  onStartCall: (kind: 'audio' | 'video') => void;
  onUnblockConversation: (convId: string) => void;
  onOpenLightbox: (url: string, caption?: string) => void;
  onNotify: (msg: string) => void;
}

const ACCENT_BUBBLE_CLASSES: Record<AccentTheme, string> = {
  cobalt: 'bg-blue-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  slate: 'bg-slate-800 dark:bg-slate-700 text-white',
  amber: 'bg-amber-600 text-white',
};

const WALLPAPER_CLASSES: Record<Conversation['wallpaper'], string> = {
  clean: 'bg-slate-50/70 dark:bg-[#090D16]',
  dots: 'bg-slate-50/70 dark:bg-[#090D16] wallpaper-dots',
  grid: 'bg-slate-50/70 dark:bg-[#090D16] wallpaper-grid',
  mist: 'bg-slate-50/70 dark:bg-[#090D16] wallpaper-mist',
};

export const MessageArea: React.FC<MessageAreaProps> = ({
  conversation,
  messages,
  contacts,
  currentUser,
  showRightPanel,
  onToggleRightPanel,
  onBackMobile,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onToggleReaction,
  onTogglePinMessage,
  onStartCall,
  onUnblockConversation,
  onOpenLightbox,
  onNotify,
}) => {
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [activeSearchIdx, setActiveSearchIdx] = useState(0);

  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiDrawer, setShowEmojiDrawer] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'emojis' | 'stickers'>('emojis');
  const [openReactionMsgId, setOpenReactionMsgId] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  // Voice playback state
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [playProgress, setPlayProgress] = useState(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const playIntervalRef = useRef<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const msgRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const getSender = (senderId: string) => {
    if (senderId === currentUser.id) return currentUser;
    return contacts.find((c) => c.id === senderId);
  };

  const partner = useMemo(() => {
    if (!conversation || conversation.type !== 'direct') return undefined;
    const pid = conversation.participantIds.find((id) => id !== currentUser.id);
    return pid ? contacts.find((c) => c.id === pid) : undefined;
  }, [conversation, contacts, currentUser.id]);

  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.pinned && !m.deleted),
    [messages]
  );

  const searchMatches = useMemo(() => {
    if (!inChatQuery.trim()) return [];
    const q = inChatQuery.toLowerCase();
    return messages
      .filter((m) => !m.deleted && m.text.toLowerCase().includes(q))
      .map((m) => m.id);
  }, [inChatQuery, messages]);

  useEffect(() => {
    setReplyingTo(null);
    setEditingMsg(null);
    setDraft('');
    setShowSearchBar(false);
    setInChatQuery('');
    setShowAttachMenu(false);
    setShowEmojiDrawer(false);
    setOpenReactionMsgId(null);
  }, [conversation?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, conversation?.id, conversation?.isTyping]);

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
      if (audioPlayerRef.current) audioPlayerRef.current.pause();
    };
  }, []);

  const scrollToMessage = (msgId: string) => {
    const el = msgRefs.current[msgId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId(null), 1600);
    }
  };

  const jumpSearch = (dir: 1 | -1) => {
    if (searchMatches.length === 0) return;
    const nextIdx =
      (activeSearchIdx + dir + searchMatches.length) % searchMatches.length;
    setActiveSearchIdx(nextIdx);
    scrollToMessage(searchMatches[nextIdx]);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!conversation || conversation.blocked) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (editingMsg) {
      onEditMessage(editingMsg.id, trimmed);
      setEditingMsg(null);
      setDraft('');
      return;
    }

    onSendMessage(trimmed, {
      kind: 'text',
      replyToId: replyingTo?.id,
    });
    setDraft('');
    setReplyingTo(null);
    setShowEmojiDrawer(false);
  };

  const startRecording = async () => {
    if (!conversation || conversation.blocked) return;
    setIsRecording(true);
    setRecordingSec(0);
    audioChunksRef.current = [];

    recordingTimerRef.current = window.setInterval(() => {
      setRecordingSec((s) => s + 1);
    }, 1000);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.start();
    } catch {
      // Sandbox / permission denied fallback: still records visual timer & realistic waveform voice note
      mediaRecorderRef.current = null;
    }
  };

  const stopRecording = (send: boolean) => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    const duration = Math.max(1, recordingSec);

    const finishWithUrl = (audioUrl?: string) => {
      if (send) {
        const waveform = Array.from({ length: 22 }, () =>
          Math.floor(22 + Math.random() * 68)
        );
        onSendMessage('Voice message', {
          kind: 'voice',
          replyToId: replyingTo?.id,
          attachment: {
            name: `voice-note-${duration}s.webm`,
            size: `${Math.max(12, duration * 8)} KB`,
            url: audioUrl,
            durationSec: duration,
            waveform,
          },
        });
        setReplyingTo(null);
      }
      setIsRecording(false);
      setRecordingSec(0);
    };

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach((t) => t.stop());
        if (send && audioChunksRef.current.length > 0) {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          finishWithUrl(url);
        } else {
          finishWithUrl();
        }
      };
      recorder.stop();
    } else {
      finishWithUrl();
    }
  };

  const toggleVoicePlayback = (msg: Message) => {
    if (playingMsgId === msg.id) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
      setPlayingMsgId(null);
      setPlayProgress(0);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }

    setPlayingMsgId(msg.id);
    setPlayProgress(0);

    const totalSec = msg.attachment?.durationSec || 12;
    if (msg.attachment?.url) {
      const audio = new Audio(msg.attachment.url);
      audioPlayerRef.current = audio;
      audio.ontimeupdate = () => {
        if (audio.duration) {
          setPlayProgress(Math.min(100, (audio.currentTime / audio.duration) * 100));
        }
      };
      audio.onended = () => {
        setPlayingMsgId(null);
        setPlayProgress(0);
      };
      audio.play().catch(() => {
        // fallback progress timer
      });
    } else {
      const stepMs = 150;
      const increment = (100 / (totalSec * 1000)) * stepMs;
      playIntervalRef.current = window.setInterval(() => {
        setPlayProgress((prev) => {
          if (prev + increment >= 100) {
            if (playIntervalRef.current) clearInterval(playIntervalRef.current);
            setPlayingMsgId(null);
            return 0;
          }
          return prev + increment;
        });
      }, stepMs);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const sizeKb = Math.round(file.size / 1024);
    const sizeStr =
      sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    onSendMessage(draft.trim(), {
      kind: 'image',
      replyToId: replyingTo?.id,
      attachment: {
        name: file.name,
        size: sizeStr,
        url,
        mimeType: file.type,
      },
    });
    setDraft('');
    setReplyingTo(null);
    setShowAttachMenu(false);
    e.target.value = '';
  };

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeStr =
      sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    onSendMessage(`Shared ${file.name}`, {
      kind: 'file',
      replyToId: replyingTo?.id,
      attachment: {
        name: file.name,
        size: sizeStr,
        mimeType: file.type || 'application/octet-stream',
      },
    });
    setReplyingTo(null);
    setShowAttachMenu(false);
    e.target.value = '';
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!conversation) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-[#090D16] text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
          <Send className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
          Select a conversation
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1.5">
          Choose a direct chat or group channel from the sidebar to start messaging, sharing files, or starting a call.
        </p>
      </main>
    );
  }

  const onlineMembersCount =
    conversation.type === 'group'
      ? conversation.participantIds.filter((id) => {
          if (id === currentUser.id) return currentUser.status === 'online';
          return contacts.find((c) => c.id === id)?.status === 'online';
        }).length
      : 0;

  const headerSubtext = conversation.isTyping
    ? conversation.type === 'group' && conversation.typingUserName
      ? `${conversation.typingUserName} is typing...`
      : 'Typing...'
    : conversation.type === 'group'
    ? `${conversation.participantIds.length} members · ${onlineMembersCount} online`
    : partner?.status === 'online'
    ? 'Online · Active now'
    : partner?.lastSeen || 'Offline';

  return (
    <main className="flex-1 flex flex-col h-full min-w-0 relative bg-slate-50 dark:bg-[#090D16]">
      {/* Chat Header */}
      <header className="h-[68px] shrink-0 px-4 md:px-6 flex items-center justify-between gap-4 bg-white dark:bg-[#0F1624] border-b border-slate-200 dark:border-slate-800/90 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to chat list"
            className="md:hidden w-9 h-9 -ml-1 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onToggleRightPanel}
            className="flex items-center gap-3 min-w-0 text-left group focus-visible:outline-none"
          >
            <Avatar
              src={conversation.avatar || partner?.avatar}
              name={conversation.name}
              initials={conversation.initials}
              colorClass={conversation.avatarColor}
              size="md"
              status={partner?.status}
              showStatus={conversation.type === 'direct'}
              isGroup={conversation.type === 'group'}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {conversation.name}
                </h2>
              </div>
              <p
                className={`text-xs truncate ${
                  conversation.isTyping
                    ? 'text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {headerSubtext}
              </p>
            </div>
          </button>
        </div>

        {/* Header Call & Panel Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowSearchBar((v) => !v);
              setInChatQuery('');
            }}
            title="Search in conversation"
            aria-label="Search in conversation"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              showSearchBar
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => onStartCall('audio')}
            disabled={conversation.blocked}
            title="Start voice call"
            aria-label="Start voice call"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Phone className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => onStartCall('video')}
            disabled={conversation.blocked}
            title="Start video call"
            aria-label="Start video call"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Video className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleRightPanel}
            title="Conversation details"
            aria-label="Toggle conversation info panel"
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              showRightPanel
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Info className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Collapsible In-Chat Message Search Bar */}
      {showSearchBar && (
        <div className="px-4 md:px-6 py-2.5 bg-white dark:bg-[#0F1624] border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={inChatQuery}
            onChange={(e) => {
              setInChatQuery(e.target.value);
              setActiveSearchIdx(0);
            }}
            placeholder="Find messages in this chat..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {inChatQuery && (
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {searchMatches.length === 0
                ? '0 matches'
                : `${activeSearchIdx + 1} / ${searchMatches.length}`}
            </span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => jumpSearch(-1)}
              disabled={searchMatches.length === 0}
              aria-label="Previous match"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => jumpSearch(1)}
              disabled={searchMatches.length === 0}
              aria-label="Next match"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSearchBar(false);
                setInChatQuery('');
              }}
              aria-label="Close message search"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMessages.length > 0 && (
        <div className="px-4 md:px-6 py-2 bg-white/90 dark:bg-[#0F1624]/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => scrollToMessage(pinnedMessages[pinnedMessages.length - 1].id)}
            className="flex items-center gap-2.5 min-w-0 text-left group"
          >
            <Pin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mr-2">
                Pinned message
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {pinnedMessages[pinnedMessages.length - 1].text ||
                  pinnedMessages[pinnedMessages.length - 1].attachment?.name}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              onTogglePinMessage(pinnedMessages[pinnedMessages.length - 1].id)
            }
            title="Unpin message"
            aria-label="Unpin message"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Message Feed */}
      <div
        className={`flex-1 overflow-y-auto chat-scroll px-4 md:px-6 py-5 space-y-4 ${
          WALLPAPER_CLASSES[conversation.wallpaper]
        }`}
      >
        {messages.map((msg, idx) => {
          const prevMsg = idx > 0 ? messages[idx - 1] : null;
          const showDateDivider = !prevMsg || prevMsg.dateGroup !== msg.dateGroup;
          const isMe = msg.senderId === currentUser.id;
          const sender = getSender(msg.senderId);
          const showSenderName =
            conversation.type === 'group' &&
            !isMe &&
            (!prevMsg || prevMsg.senderId !== msg.senderId || showDateDivider);

          const repliedMessage = msg.replyToId
            ? messages.find((m) => m.id === msg.replyToId)
            : undefined;
          const repliedSender = repliedMessage
            ? getSender(repliedMessage.senderId)
            : undefined;

          const isHighlighted =
            highlightedMsgId === msg.id ||
            (inChatQuery.trim() && searchMatches.includes(msg.id));

          return (
            <React.Fragment key={msg.id}>
              {showDateDivider && (
                <div className="flex items-center justify-center my-2">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-3 py-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60">
                    {msg.dateGroup}
                  </span>
                </div>
              )}

              {msg.kind === 'call' ? (
                <div className="flex items-center justify-center my-1">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 text-xs text-slate-600 dark:text-slate-300">
                    {msg.attachment?.callKind === 'video' ? (
                      <Video className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    )}
                    <span>
                      {msg.attachment?.callKind === 'video' ? 'Video call' : 'Audio call'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {msg.attachment?.callDuration || 'Ended'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  ref={(el) => {
                    msgRefs.current[msg.id] = el;
                  }}
                  className={`group flex items-end gap-2.5 transition-colors rounded-xl ${
                    isMe ? 'justify-end' : 'justify-start'
                  } ${
                    isHighlighted
                      ? 'ring-2 ring-blue-500/60 bg-blue-500/5 p-1 -m-1'
                      : ''
                  }`}
                >
                  {!isMe && (
                    <div className="w-8 shrink-0">
                      {(!prevMsg ||
                        prevMsg.senderId !== msg.senderId ||
                        showDateDivider) && (
                        <Avatar
                          src={sender?.avatar}
                          name={sender?.name || 'Contact'}
                          initials={sender?.initials || 'U'}
                          colorClass={sender?.avatarColor}
                          size="xs"
                        />
                      )}
                    </div>
                  )}

                  <div
                    className={`relative flex flex-col max-w-[82%] sm:max-w-[70%] lg:max-w-[60%] ${
                      isMe ? 'items-end' : 'items-start'
                    }`}
                  >
                    {showSenderName && (
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 px-1">
                        {sender?.name}
                      </span>
                    )}

                    <div className="relative flex items-center gap-1.5">
                      {/* Hover Action Toolbar (Left of Sent Bubble) */}
                      {isMe && !msg.deleted && (
                        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shadow-sm">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenReactionMsgId(
                                openReactionMsgId === msg.id ? null : msg.id
                              )
                            }
                            title="React"
                            aria-label="Add reaction"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <Smile className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyingTo(msg)}
                            title="Reply"
                            aria-label="Reply to message"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <CornerUpLeft className="w-3.5 h-3.5" />
                          </button>
                          {msg.kind === 'text' && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsg(msg);
                                setDraft(msg.text);
                              }}
                              title="Edit"
                              aria-label="Edit message"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onTogglePinMessage(msg.id)}
                            title={msg.pinned ? 'Unpin' : 'Pin'}
                            aria-label={msg.pinned ? 'Unpin message' : 'Pin message'}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            {msg.pinned ? (
                              <PinOff className="w-3.5 h-3.5" />
                            ) : (
                              <Pin className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(msg.id)}
                            title="Delete"
                            aria-label="Delete message"
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Bubble Container */}
                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${
                          msg.deleted
                            ? 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 italic border border-slate-200 dark:border-slate-800'
                            : msg.kind === 'sticker'
                            ? 'bg-transparent p-0'
                            : isMe
                            ? `${ACCENT_BUBBLE_CLASSES[conversation.accent]} rounded-br-md shadow-xs`
                            : 'bg-white dark:bg-[#141D2F] text-slate-900 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 rounded-bl-md shadow-xs'
                        }`}
                      >
                        {msg.deleted ? (
                          <span className="text-xs">This message was deleted.</span>
                        ) : (
                          <>
                            {/* Reply-to preview block */}
                            {repliedMessage && (
                              <button
                                type="button"
                                onClick={() => scrollToMessage(repliedMessage.id)}
                                className={`w-full text-left mb-2 rounded-xl px-2.5 py-1.5 text-xs transition-opacity hover:opacity-90 ${
                                  isMe
                                    ? 'bg-black/15 text-white/90'
                                    : 'bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                <div className="font-semibold text-[11px]">
                                  {repliedSender?.name || 'Message'}
                                </div>
                                <div className="truncate opacity-85">
                                  {repliedMessage.deleted
                                    ? 'Deleted message'
                                    : repliedMessage.text ||
                                      repliedMessage.attachment?.name}
                                </div>
                              </button>
                            )}

                            {/* Sticker Message */}
                            {msg.kind === 'sticker' && (
                              <div className="px-5 py-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm min-w-[160px] text-center">
                                <div className="text-xs uppercase tracking-wider opacity-80 font-medium">
                                  CONNECT Sticker
                                </div>
                                <div className="text-lg font-display font-bold mt-0.5">
                                  {msg.attachment?.stickerLabel || msg.text}
                                </div>
                              </div>
                            )}

                            {/* Image Message */}
                            {msg.kind === 'image' && msg.attachment?.url && (
                              <div className="mb-1.5 overflow-hidden rounded-xl">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenLightbox(
                                      msg.attachment!.url!,
                                      msg.text || msg.attachment!.name
                                    )
                                  }
                                  className="block focus-visible:outline-none"
                                >
                                  <img
                                    src={msg.attachment.url}
                                    alt={msg.attachment.name}
                                    referrerPolicy="no-referrer"
                                    className="max-h-64 w-full object-cover rounded-xl hover:opacity-95 transition-opacity"
                                  />
                                </button>
                              </div>
                            )}

                            {/* File / Document Message */}
                            {msg.kind === 'file' && msg.attachment && (
                              <div
                                className={`flex items-center gap-3 p-2.5 rounded-xl mb-1.5 ${
                                  isMe
                                    ? 'bg-black/15'
                                    : 'bg-slate-100 dark:bg-slate-800/80'
                                }`}
                              >
                                <div
                                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                    isMe
                                      ? 'bg-white/20 text-white'
                                      : 'bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400'
                                  }`}
                                >
                                  <FileText className="w-5 h-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold truncate">
                                    {msg.attachment.name}
                                  </div>
                                  <div
                                    className={`text-[11px] font-mono tabular-nums ${
                                      isMe
                                        ? 'text-white/75'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {msg.attachment.size}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onNotify(
                                      `Downloaded ${msg.attachment?.name}`
                                    )
                                  }
                                  aria-label={`Download ${msg.attachment.name}`}
                                  className={`p-2 rounded-lg transition-colors ${
                                    isMe
                                      ? 'hover:bg-white/20 text-white'
                                      : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                              </div>
                            )}

                            {/* Voice Note Message */}
                            {msg.kind === 'voice' && msg.attachment && (
                              <div className="flex items-center gap-3 min-w-[210px] sm:min-w-[240px] py-0.5">
                                <button
                                  type="button"
                                  onClick={() => toggleVoicePlayback(msg)}
                                  aria-label={
                                    playingMsgId === msg.id
                                      ? 'Pause voice message'
                                      : 'Play voice message'
                                  }
                                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                    isMe
                                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                                      : 'bg-blue-600 text-white hover:bg-blue-700'
                                  }`}
                                >
                                  {playingMsgId === msg.id ? (
                                    <Pause className="w-4 h-4" />
                                  ) : (
                                    <Play className="w-4 h-4 ml-0.5" />
                                  )}
                                </button>
                                <div className="flex-1 flex flex-col gap-1">
                                  <div className="flex items-end gap-[3px] h-7">
                                    {(
                                      msg.attachment.waveform || [
                                        30, 60, 45, 80, 50, 75, 40, 65, 85, 55,
                                        35, 70, 50, 40, 60, 45,
                                      ]
                                    ).map((bar, barIdx, arr) => {
                                      const pct = (barIdx / arr.length) * 100;
                                      const activeBar =
                                        playingMsgId === msg.id &&
                                        pct <= playProgress;
                                      return (
                                        <span
                                          key={barIdx}
                                          style={{ height: `${Math.max(18, bar)}%` }}
                                          className={`w-[3px] rounded-full transition-colors ${
                                            isMe
                                              ? activeBar
                                                ? 'bg-white'
                                                : 'bg-white/45'
                                              : activeBar
                                              ? 'bg-blue-600 dark:bg-blue-400'
                                              : 'bg-slate-300 dark:bg-slate-600'
                                          }`}
                                        />
                                      );
                                    })}
                                  </div>
                                  <span
                                    className={`text-[11px] font-mono tabular-nums ${
                                      isMe
                                        ? 'text-white/80'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {formatTimer(msg.attachment.durationSec || 0)}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Message Text */}
                            {msg.text &&
                              msg.kind !== 'voice' &&
                              msg.kind !== 'sticker' && (
                                <p className="whitespace-pre-wrap break-words">
                                  {msg.text}
                                </p>
                              )}

                            {/* Timestamp & Read Receipts */}
                            <div
                              className={`flex items-center justify-end gap-1.5 mt-1 text-[11px] font-mono tabular-nums ${
                                msg.kind === 'sticker'
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : isMe
                                  ? 'text-white/75'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {msg.pinned && <Pin className="w-3 h-3" />}
                              {msg.edited && (
                                <span className="font-sans text-[10px]">edited</span>
                              )}
                              <span>{msg.timestamp}</span>
                              {isMe && (
                                <span>
                                  {msg.status === 'read' ? (
                                    <CheckCheck className="w-3.5 h-3.5 text-sky-200" />
                                  ) : msg.status === 'delivered' ? (
                                    <CheckCheck className="w-3.5 h-3.5" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5" />
                                  )}
                                </span>
                              )}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Hover Action Toolbar (Right of Received Bubble) */}
                      {!isMe && !msg.deleted && (
                        <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 shadow-sm">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenReactionMsgId(
                                openReactionMsgId === msg.id ? null : msg.id
                              )
                            }
                            title="React"
                            aria-label="Add reaction"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <Smile className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyingTo(msg)}
                            title="Reply"
                            aria-label="Reply to message"
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <CornerUpLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onTogglePinMessage(msg.id)}
                            title={msg.pinned ? 'Unpin' : 'Pin'}
                            aria-label={msg.pinned ? 'Unpin message' : 'Pin message'}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            {msg.pinned ? (
                              <PinOff className="w-3.5 h-3.5" />
                            ) : (
                              <Pin className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(msg.id)}
                            title="Delete"
                            aria-label="Delete message"
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Quick Reaction Popover */}
                      {openReactionMsgId === msg.id && (
                        <div
                          className={`absolute -top-11 z-20 flex items-center gap-1 px-2 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg ${
                            isMe ? 'right-0' : 'left-0'
                          }`}
                        >
                          {QUICK_EMOJIS.slice(0, 6).map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                onToggleReaction(msg.id, emoji);
                                setOpenReactionMsgId(null);
                              }}
                              className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-base transition-transform hover:scale-110"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Message Reactions Row */}
                    {msg.reactions.length > 0 && !msg.deleted && (
                      <div className="flex flex-wrap items-center gap-1 mt-1 px-1">
                        {msg.reactions.map((r) => {
                          const iReacted = r.userIds.includes(currentUser.id);
                          return (
                            <button
                              key={r.emoji}
                              type="button"
                              onClick={() => onToggleReaction(msg.id, r.emoji)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs border transition-colors ${
                                iReacted
                                  ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/40 text-blue-700 dark:text-blue-300'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                              }`}
                            >
                              <span>{r.emoji}</span>
                              <span className="font-mono tabular-nums text-[11px]">
                                {r.userIds.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Typing Indicator Bubble */}
        {conversation.isTyping && (
          <div className="flex items-end gap-2.5">
            <Avatar
              src={conversation.avatar || partner?.avatar}
              name={conversation.typingUserName || conversation.name}
              initials={conversation.initials}
              colorClass={conversation.avatarColor}
              size="xs"
            />
            <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-3" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Blocked User Banner OR Bottom Composer */}
      {conversation.blocked ? (
        <div className="px-6 py-4 bg-white dark:bg-[#0F1624] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 pb-20 md:pb-4">
          <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
            <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
            <span>You blocked this contact. Unblock to resume messaging.</span>
          </div>
          <button
            type="button"
            onClick={() => onUnblockConversation(conversation.id)}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium whitespace-nowrap"
          >
            Unblock User
          </button>
        </div>
      ) : (
        <footer className="relative shrink-0 bg-white dark:bg-[#0F1624] border-t border-slate-200 dark:border-slate-800/90 px-4 md:px-6 py-3 pb-16 md:pb-3">
          {/* Hidden File Inputs */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFileChange}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleDocFileChange}
            className="hidden"
          />

          {/* Emoji & Sticker Drawer */}
          {showEmojiDrawer && (
            <div className="absolute bottom-full left-4 md:left-6 mb-2 w-[310px] rounded-2xl bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-slate-700 shadow-xl p-3 z-30">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('emojis')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      drawerTab === 'emojis'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Emojis
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('stickers')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      drawerTab === 'stickers'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Stickers
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmojiDrawer(false)}
                  aria-label="Close emoji drawer"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {drawerTab === 'emojis' ? (
                <div className="grid grid-cols-6 gap-1">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setDraft((d) => `${d}${em}`)}
                      className="h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xl flex items-center justify-center transition-transform hover:scale-110"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {STICKER_PACK.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onSendMessage(st.label, {
                          kind: 'sticker',
                          attachment: {
                            name: st.label,
                            size: '',
                            stickerId: st.id,
                            stickerLabel: st.label,
                          },
                        });
                        setShowEmojiDrawer(false);
                      }}
                      className={`p-3 rounded-xl text-left transition-transform hover:scale-[1.02] ${st.accent}`}
                    >
                      <div className="text-[10px] uppercase tracking-wider opacity-80">
                        {st.sub}
                      </div>
                      <div className="text-sm font-display font-bold mt-0.5">
                        {st.label}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Attachment Menu Popover */}
          {showAttachMenu && (
            <div className="absolute bottom-full left-4 md:left-6 mb-2 w-56 rounded-2xl bg-white dark:bg-[#141D2F] border border-slate-200 dark:border-slate-700 shadow-xl p-1.5 z-30">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Share Photo</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Share Document</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSendMessage('Prototype render update', {
                    kind: 'image',
                    attachment: {
                      name: 'studio-prototype.jpg',
                      size: '2.1 MB',
                      url: '/src/assets/images/shared_media_prototype_1796742065690.jpg',
                      mimeType: 'image/jpeg',
                    },
                  });
                  setShowAttachMenu(false);
                }}
                className="w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Sticker className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Send Sample Photo</span>
              </button>
            </div>
          )}

          {/* Reply or Edit Context Banner */}
          {(replyingTo || editingMsg) && (
            <div className="mb-2.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                  {editingMsg
                    ? 'Editing message'
                    : `Replying to ${
                        getSender(replyingTo!.senderId)?.name || 'message'
                      }`}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {editingMsg
                    ? editingMsg.text
                    : replyingTo!.text || replyingTo!.attachment?.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyingTo(null);
                  setEditingMsg(null);
                  if (editingMsg) setDraft('');
                }}
                aria-label="Cancel reply or edit"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Voice Recording Active Bar OR Standard Text Input Bar */}
          {isRecording ? (
            <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                <span className="text-sm font-medium text-rose-700 dark:text-rose-300">
                  Recording voice note
                </span>
                <span className="text-sm font-mono tabular-nums text-rose-600 dark:text-rose-400">
                  {formatTimer(recordingSec)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stopRecording(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => stopRecording(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium transition-colors"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Send Voice</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAttachMenu((v) => !v);
                  setShowEmojiDrawer(false);
                }}
                title="Attach photo or document"
                aria-label="Attach photo or document"
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  showAttachMenu
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Paperclip className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowEmojiDrawer((v) => !v);
                  setShowAttachMenu(false);
                }}
                title="Emojis and stickers"
                aria-label="Open emojis and stickers"
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  showEmojiDrawer
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Smile className="w-5 h-5" />
              </button>

              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Write a message..."
                aria-label="Message input"
                className="flex-1 resize-none max-h-32 py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-transparent focus:border-blue-500/60 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors"
              />

              {draft.trim() ? (
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Send className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  title="Record voice message"
                  aria-label="Record voice message"
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors"
                >
                  <Mic className="w-5 h-5" />
                </button>
              )}
            </form>
          )}
        </footer>
      )}
    </main>
  );
};

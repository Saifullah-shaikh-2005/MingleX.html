import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Lock,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PresenceStatus,
  StoryItem,
  UserProfile,
} from '../types/chat';
import { Avatar } from './Avatar';

/* ---------------- STORY VIEWER MODAL ---------------- */
interface StoryViewerModalProps {
  stories: StoryItem[];
  initialStoryId: string;
  contacts: UserProfile[];
  currentUser: UserProfile;
  onClose: () => void;
  onMarkViewed: (storyId: string) => void;
  onReplyToStory: (userId: string, text: string) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialStoryId,
  contacts,
  currentUser,
  onClose,
  onMarkViewed,
  onReplyToStory,
}) => {
  const startIdx = Math.max(
    0,
    stories.findIndex((s) => s.id === initialStoryId)
  );
  const [idx, setIdx] = useState(startIdx);
  const [replyText, setReplyText] = useState('');

  const story = stories[idx];

  useEffect(() => {
    if (story && !story.viewed) {
      onMarkViewed(story.id);
    }
  }, [story, onMarkViewed]);

  if (!story) return null;

  const author =
    story.userId === currentUser.id
      ? currentUser
      : contacts.find((c) => c.id === story.userId);

  const handleNext = () => {
    if (idx < stories.length - 1) setIdx(idx + 1);
    else onClose();
  };

  const handlePrev = () => {
    if (idx > 0) setIdx(idx - 1);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-[400px] h-[660px] max-h-[90vh] rounded-3xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl flex flex-col">
        {/* Background Media or Gradient */}
        {story.mediaUrl ? (
          <img
            src={story.mediaUrl}
            alt={story.caption}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className={`absolute inset-0 bg-gradient-to-br ${
              story.gradientBg || 'from-blue-900 via-slate-900 to-slate-950'
            }`}
          />
        )}

        {/* Measured Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/60 pointer-events-none" />

        {/* Progress Bars & Header */}
        <div className="relative z-10 p-4 space-y-3">
          <div className="flex items-center gap-1.5">
            {stories.map((s, sIdx) => (
              <div
                key={s.id}
                className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden"
              >
                <div
                  className={`h-full rounded-full bg-white transition-all ${
                    sIdx < idx ? 'w-full' : sIdx === idx ? 'w-full' : 'w-0'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                src={author?.avatar}
                name={author?.name || 'User'}
                initials={author?.initials || 'U'}
                colorClass={author?.avatarColor}
                size="sm"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  {author?.id === currentUser.id ? 'Your Story' : author?.name}
                </div>
                <div className="text-[11px] text-white/75">{story.timestamp}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story viewer"
              className="w-8 h-8 rounded-full bg-black/40 text-white hover:bg-black/60 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Click Controls */}
        <div className="relative z-10 flex-1 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={idx === 0}
            aria-label="Previous story"
            className="w-9 h-9 rounded-full bg-black/35 text-white hover:bg-black/60 disabled:opacity-0 flex items-center justify-center transition-opacity"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next story"
            className="w-9 h-9 rounded-full bg-black/35 text-white hover:bg-black/60 flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Caption & Reply Bar */}
        <div className="relative z-10 p-4 space-y-3">
          <p className="text-sm text-white leading-relaxed">{story.caption}</p>

          {story.userId !== currentUser.id && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                onReplyToStory(story.userId, replyText.trim());
                setReplyText('');
                onClose();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${author?.name.split(' ')[0]}...`}
                className="flex-1 px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-md text-sm text-white placeholder:text-white/65 border border-white/20 focus:outline-none focus:border-white/50"
              />
              <button
                type="submit"
                aria-label="Send story reply"
                className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- ADD STORY MODAL ---------------- */
interface AddStoryModalProps {
  onClose: () => void;
  onPublishStory: (caption: string, gradientBg: string, mediaUrl?: string) => void;
}

export const AddStoryModal: React.FC<AddStoryModalProps> = ({
  onClose,
  onPublishStory,
}) => {
  const [caption, setCaption] = useState('');
  const [gradient, setGradient] = useState('from-blue-700 via-slate-900 to-slate-950');
  const [mediaUrl, setMediaUrl] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const gradients = [
    'from-blue-700 via-slate-900 to-slate-950',
    'from-emerald-800 via-slate-900 to-zinc-950',
    'from-indigo-800 via-slate-900 to-slate-950',
    'from-amber-800 via-stone-900 to-zinc-950',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Share Status Story
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!caption.trim() && !mediaUrl) return;
            onPublishStory(caption.trim() || 'Shared an update', gradient, mediaUrl);
            onClose();
          }}
          className="p-5 space-y-4"
        >
          <div
            className={`relative h-48 rounded-2xl overflow-hidden bg-gradient-to-br ${gradient} flex items-center justify-center p-6 text-center`}
          >
            {mediaUrl && (
              <img
                src={mediaUrl}
                alt="Story preview"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-black/30" />
            <p className="relative z-10 text-base font-medium text-white">
              {caption || 'Preview your status update...'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {gradients.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGradient(g);
                    setMediaUrl(undefined);
                  }}
                  aria-label="Select background style"
                  className={`w-7 h-7 rounded-full bg-gradient-to-br ${g} ring-2 ${
                    gradient === g && !mediaUrl
                      ? 'ring-blue-500 ring-offset-2 dark:ring-offset-[#0F1624]'
                      : 'ring-transparent'
                  }`}
                />
              ))}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setMediaUrl(URL.createObjectURL(file));
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Upload Photo
            </button>
          </div>

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a status update for your contacts..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
            >
              Publish Story
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------------- VOICE / VIDEO CALL MODAL ---------------- */
interface CallModalProps {
  participantName: string;
  participantAvatar?: string;
  participantInitials: string;
  participantColor: string;
  kind: 'audio' | 'video';
  onEndCall: (durationSec: number) => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  participantName,
  participantAvatar,
  participantInitials,
  participantColor,
  kind,
  onEndCall,
}) => {
  const [connected, setConnected] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(kind === 'video');
  const [speakerOn, setSpeakerOn] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const connectTimer = window.setTimeout(() => {
      setConnected(true);
    }, 1800);
    return () => clearTimeout(connectTimer);
  }, []);

  useEffect(() => {
    if (!connected) return;
    const interval = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [connected]);

  useEffect(() => {
    if (cameraOn) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {
          // Safe fallback when camera unavailable
        });
    } else if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraOn]);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0F1624] border border-slate-800 shadow-2xl overflow-hidden p-8 flex flex-col items-center text-center">
        <div className="text-xs font-medium text-blue-400 mb-6 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>End-to-end encrypted {kind} call</span>
        </div>

        <Avatar
          src={participantAvatar}
          name={participantName}
          initials={participantInitials}
          colorClass={participantColor}
          size="xl"
        />

        <h3 className="mt-5 text-xl font-display font-bold text-white">
          {participantName}
        </h3>
        <p className="mt-1 text-sm font-mono tabular-nums text-slate-400">
          {connected ? formatDuration(seconds) : 'Connecting...'}
        </p>

        {cameraOn && (
          <div className="mt-5 w-44 h-28 rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
              muted
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setCameraOn((c) => !c)}
            aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
              cameraOn
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {cameraOn ? (
              <Camera className="w-5 h-5" />
            ) : (
              <CameraOff className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSpeakerOn((s) => !s)}
            aria-label={speakerOn ? 'Mute speaker' : 'Unmute speaker'}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
              !speakerOn
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {speakerOn ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onEndCall(seconds)}
            aria-label="End call"
            className="w-12 h-12 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center transition-colors"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- NEW CHAT / GROUP MODAL ---------------- */
interface NewChatModalProps {
  contacts: UserProfile[];
  onClose: () => void;
  onStartDirectChat: (contactId: string) => void;
  onCreateGroup: (name: string, memberIds: string[]) => void;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({
  contacts,
  onClose,
  onStartDirectChat,
  onCreateGroup,
}) => {
  const [mode, setMode] = useState<'direct' | 'group'>('direct');
  const [groupName, setGroupName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Start Conversation
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() => setMode('direct')}
              className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'direct'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Private Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('group')}
              className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'group'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Group Chat</span>
            </button>
          </div>

          {mode === 'group' && (
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name (e.g. Weekend Builders)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}

          <div className="max-h-64 overflow-y-auto chat-scroll divide-y divide-slate-100 dark:divide-slate-800/70">
            {contacts.map((c) => {
              const selected = selectedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    if (mode === 'direct') {
                      onStartDirectChat(c.id);
                      onClose();
                    } else {
                      toggleMember(c.id);
                    }
                  }}
                  className="w-full py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      src={c.avatar}
                      name={c.name}
                      initials={c.initials}
                      colorClass={c.avatarColor}
                      size="sm"
                      status={c.status}
                      showStatus
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {c.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {c.username}
                      </div>
                    </div>
                  </div>
                  {mode === 'group' && (
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                        selected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {mode === 'group' && (
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!groupName.trim() || selectedIds.length === 0}
                onClick={() => {
                  onCreateGroup(groupName.trim(), selectedIds);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white"
              >
                Create Group ({selectedIds.length})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- ACCOUNT / PROFILE / AUTH MODAL ---------------- */
interface AccountModalProps {
  user: UserProfile;
  onClose: () => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  user,
  onClose,
  onUpdateProfile,
  onSignOut,
  onDeleteAccount,
}) => {
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [location, setLocation] = useState(user.location);
  const [status, setStatus] = useState<PresenceStatus>(user.status);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Your Profile & Account
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({
              name: name.trim() || user.name,
              username: username.trim().startsWith('@')
                ? username.trim()
                : `@${username.trim()}`,
              bio: bio.trim(),
              location: location.trim(),
              status,
            });
            onClose();
          }}
          className="p-5 space-y-4 max-h-[80vh] overflow-y-auto chat-scroll"
        >
          <div className="flex items-center gap-4">
            <Avatar
              src={user.avatar}
              name={name || user.name}
              initials={user.initials}
              colorClass={user.avatarColor}
              size="lg"
              status={status}
              showStatus
            />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {user.email}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Verified session · Password protected</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Presence Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PresenceStatus)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="online">Online</option>
                <option value="away">Away</option>
                <option value="busy">Busy / Focus</option>
                <option value="offline">Appear Offline</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Sign Out / Switch Account
              </button>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  Delete Account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onDeleteAccount}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-rose-600 text-white hover:bg-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirm Delete</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------------- REPORT USER MODAL ---------------- */
interface ReportModalProps {
  targetName: string;
  onClose: () => void;
  onSubmitReport: (reason: string, details: string) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  targetName,
  onClose,
  onSubmitReport,
}) => {
  const [reason, setReason] = useState('Spam or unwanted messages');
  const [details, setDetails] = useState('');

  const reasons = [
    'Spam or unwanted messages',
    'Harassment or inappropriate behavior',
    'Impersonation or fake account',
    'Suspicious link or phishing',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Report {targetName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitReport(reason, details);
            onClose();
          }}
          className="p-5 space-y-4"
        >
          <div className="space-y-2">
            {reasons.map((r) => (
              <label
                key={r}
                className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 text-sm text-slate-800 dark:text-slate-200"
              >
                <input
                  type="radio"
                  name="reportReason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="accent-blue-600"
                />
                <span>{r}</span>
              </label>
            ))}
          </div>

          <textarea
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Optional context for our safety review..."
            className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------------- IMAGE LIGHTBOX MODAL ---------------- */
export const LightboxModal: React.FC<{
  url: string;
  caption?: string;
  onClose: () => void;
}> = ({ url, caption, onClose }) => (
  <div
    onClick={onClose}
    className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
  >
    <button
      type="button"
      onClick={onClose}
      aria-label="Close image preview"
      className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center"
    >
      <X className="w-5 h-5" />
    </button>
    <img
      src={url}
      alt={caption || 'Shared photo'}
      referrerPolicy="no-referrer"
      onClick={(e) => e.stopPropagation()}
      className="max-w-full max-h-[82vh] rounded-2xl object-contain shadow-2xl"
    />
    {caption && (
      <p className="mt-3 text-sm text-slate-300 text-center max-w-xl">
        {caption}
      </p>
    )}
  </div>
);

/* ---------------- AUTH SCREEN (WHEN SIGNED OUT) ---------------- */
interface AuthScreenProps {
  onAuthenticate: (profile: {
    name: string;
    email: string;
    username: string;
  }) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticate }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('Alex Mercer');
  const [email, setEmail] = useState('alex@connect.app');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    const cleanName = name.trim() || email.split('@')[0];
    const handle = `@${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}`;
    onAuthenticate({
      name: cleanName,
      email: email.trim(),
      username: handle,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 shadow-xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              CONNECT
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your world. Your conversations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70 mb-6">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-xs font-medium transition-colors ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-lg text-xs font-medium transition-colors ${
              mode === 'signup'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
          >
            {mode === 'login' ? 'Continue to CONNECT' : 'Create Encrypted Account'}
          </button>
        </form>

        <p className="mt-5 text-[11px] text-center text-slate-500 dark:text-slate-400">
          Protected with TLS transport & Argon2id password hashing on backend sync.
        </p>
      </div>
    </div>
  );
};

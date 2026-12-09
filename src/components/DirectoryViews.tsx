import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Lock,
  MessageSquare,
  Moon,
  Phone,
  PhoneMissed,
  Plus,
  Search,
  Shield,
  Sun,
  Trash2,
  UserPlus,
  Video,
} from 'lucide-react';
import {
  CallRecord,
  Conversation,
  NotificationSettings,
  PrivacySettings,
  StoryItem,
  UserProfile,
} from '../types/chat';
import { Avatar } from './Avatar';

/* ---------------- CONTACTS DIRECTORY VIEW ---------------- */
export const ContactsView: React.FC<{
  contacts: UserProfile[];
  onStartChat: (contactId: string) => void;
  onStartCall: (contactId: string, kind: 'audio' | 'video') => void;
  onAddContact: (contact: UserProfile) => void;
}> = ({ contacts, onStartChat, onStartCall, onAddContact }) => {
  const [query, setQuery] = useState('');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const filtered = contacts.filter((c) => {
    if (onlyOnline && c.status !== 'online') return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.username.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q)
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const initials = newName
      .trim()
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    onAddContact({
      id: `contact-${Date.now()}`,
      name: newName.trim(),
      username: newHandle.trim().startsWith('@')
        ? newHandle.trim()
        : `@${newHandle.trim() || newName.trim().toLowerCase().replace(/\s+/g, '')}`,
      bio: 'Added to your CONNECT contacts.',
      initials,
      avatarColor: 'bg-blue-700 text-white',
      status: 'online',
      lastSeen: 'Active now',
      email: newEmail.trim() || 'contact@connect.app',
      phone: '+1 (415) 555-0192',
      location: 'Remote',
    });
    setNewName('');
    setNewHandle('');
    setNewEmail('');
    setShowAddForm(false);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto chat-scroll bg-slate-50 dark:bg-[#090D16] p-6 md:p-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
              Contacts
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {contacts.length} people ·{' '}
              {contacts.filter((c) => c.status === 'online').length} online now
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreate}
            className="p-4 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={newHandle}
              onChange={(e) => setNewHandle(e.target.value)}
              placeholder="@username"
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email address"
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
            >
              Save Contact
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search contacts by name, @handle, or city..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setOnlyOnline(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                !onlyOnline
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setOnlyOnline(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                onlyOnline
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Online
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={c.avatar}
                  name={c.name}
                  initials={c.initials}
                  colorClass={c.avatarColor}
                  size="md"
                  status={c.status}
                  showStatus
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {c.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {c.username} · {c.location}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onStartChat(c.id)}
                  title="Send message"
                  className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/25 flex items-center justify-center"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartCall(c.id, 'audio')}
                  title="Audio call"
                  className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartCall(c.id, 'video')}
                  title="Video call"
                  className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- STORIES GALLERY VIEW ---------------- */
export const StoriesView: React.FC<{
  stories: StoryItem[];
  contacts: UserProfile[];
  currentUser: UserProfile;
  onOpenStory: (storyId: string) => void;
  onOpenAddStory: () => void;
}> = ({ stories, contacts, currentUser, onOpenStory, onOpenAddStory }) => (
  <div className="flex-1 h-full overflow-y-auto chat-scroll bg-slate-50 dark:bg-[#090D16] p-6 md:p-8 pb-20 md:pb-8">
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
            Stories & Status
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Temporary 24-hour updates from your contacts
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddStory}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
        >
          <Plus className="w-4 h-4" />
          <span>Post Story</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map((story) => {
          const author =
            story.userId === currentUser.id
              ? currentUser
              : contacts.find((c) => c.id === story.userId);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(story.id)}
              className="group relative h-72 rounded-2xl overflow-hidden text-left border border-slate-200 dark:border-slate-800 shadow-xs"
            >
              {story.mediaUrl ? (
                <img
                  src={story.mediaUrl}
                  alt={story.caption}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${
                    story.gradientBg || 'from-slate-800 to-blue-900'
                  }`}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />
              <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-[2px] rounded-full ${
                      story.viewed ? 'bg-white/30' : 'bg-blue-500'
                    }`}
                  >
                    <Avatar
                      src={author?.avatar}
                      name={author?.name || 'User'}
                      initials={author?.initials || 'U'}
                      size="sm"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {author?.id === currentUser.id ? 'Your Story' : author?.name}
                    </div>
                    <div className="text-[11px] text-white/75">{story.timestamp}</div>
                  </div>
                </div>
                <p className="text-sm text-white line-clamp-3 leading-snug">
                  {story.caption}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);

/* ---------------- CALLS LOG VIEW ---------------- */
export const CallsView: React.FC<{
  calls: CallRecord[];
  contacts: UserProfile[];
  onStartCall: (contactId: string, kind: 'audio' | 'video') => void;
}> = ({ calls, contacts, onStartCall }) => (
  <div className="flex-1 h-full overflow-y-auto chat-scroll bg-slate-50 dark:bg-[#090D16] p-6 md:p-8 pb-20 md:pb-8">
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          Voice & Video Calls
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Encrypted peer-to-peer WebRTC call history
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80">
        {calls.map((call) => {
          const contact = contacts.find((c) => c.id === call.participantId);
          if (!contact) return null;
          return (
            <div
              key={call.id}
              className="px-4 py-3.5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={contact.avatar}
                  name={contact.name}
                  initials={contact.initials}
                  colorClass={contact.avatarColor}
                  size="md"
                  status={contact.status}
                  showStatus
                />
                <div className="min-w-0">
                  <div
                    className={`text-sm font-semibold truncate ${
                      call.direction === 'missed'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {contact.name}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {call.direction === 'incoming' ? (
                      <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                    ) : call.direction === 'outgoing' ? (
                      <ArrowUpRight className="w-3.5 h-3.5 text-blue-500" />
                    ) : (
                      <PhoneMissed className="w-3.5 h-3.5 text-rose-500" />
                    )}
                    <span>
                      {call.kind === 'video' ? 'Video' : 'Audio'} ·{' '}
                      {call.timestamp}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {call.duration}
                </span>
                <button
                  type="button"
                  onClick={() => onStartCall(contact.id, 'audio')}
                  aria-label={`Audio call ${contact.name}`}
                  className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartCall(contact.id, 'video')}
                  aria-label={`Video call ${contact.name}`}
                  className="w-9 h-9 rounded-xl text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 flex items-center justify-center"
                >
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

/* ---------------- SETTINGS, PRIVACY & NOTIFICATIONS VIEW ---------------- */
export const SettingsView: React.FC<{
  privacy: PrivacySettings;
  notifications: NotificationSettings;
  blockedConversations: Conversation[];
  isDark: boolean;
  onToggleTheme: () => void;
  onUpdatePrivacy: (updates: Partial<PrivacySettings>) => void;
  onUpdateNotifications: (updates: Partial<NotificationSettings>) => void;
  onUnblock: (convId: string) => void;
  onOpenAccount: () => void;
  onResetDemoData: () => void;
}> = ({
  privacy,
  notifications,
  blockedConversations,
  isDark,
  onToggleTheme,
  onUpdatePrivacy,
  onUpdateNotifications,
  onUnblock,
  onOpenAccount,
  onResetDemoData,
}) => {
  const ToggleRow: React.FC<{
    label: string;
    description: string;
    checked: boolean;
    onChange: (next: boolean) => void;
  }> = ({ label, description, checked, onChange }) => (
    <div className="py-3.5 flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium text-slate-900 dark:text-white">
          {label}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="flex-1 h-full overflow-y-auto chat-scroll bg-slate-50 dark:bg-[#090D16] p-6 md:p-8 pb-20 md:pb-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
              Privacy, Security & Notifications
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage your encryption, visibility, and alert preferences
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAccount}
            className="px-4 py-2 rounded-xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Edit Profile & Password
          </button>
        </div>

        {/* Appearance */}
        <section className="p-5 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {isDark ? (
              <Moon className="w-5 h-5 text-blue-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Interface Theme
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Currently using {isDark ? 'Dark Mode' : 'Light Mode'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-900 dark:text-white"
          >
            Switch to {isDark ? 'Light' : 'Dark'}
          </button>
        </section>

        {/* Privacy & Security */}
        <section className="p-5 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="pb-3 flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-white">
            <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Security & Privacy Controls</span>
          </div>

          <ToggleRow
            label="Two-Factor Authentication"
            description="Require verification code when signing in from a new browser."
            checked={privacy.twoFactorEnabled}
            onChange={(v) => onUpdatePrivacy({ twoFactorEnabled: v })}
          />
          <ToggleRow
            label="Read Receipts"
            description="Allow contacts to see when you have read their messages."
            checked={privacy.readReceipts}
            onChange={(v) => onUpdatePrivacy({ readReceipts: v })}
          />
          <ToggleRow
            label="Local Cache Encryption"
            description="Protect locally cached message previews with session keys."
            checked={privacy.encryptLocalCache}
            onChange={(v) => onUpdatePrivacy({ encryptLocalCache: v })}
          />

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Last Seen & Presence Visibility
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Choose who can view your online status.
              </div>
            </div>
            <select
              value={privacy.lastSeenVisibility}
              onChange={(e) =>
                onUpdatePrivacy({
                  lastSeenVisibility: e.target.value as PrivacySettings['lastSeenVisibility'],
                })
              }
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="everyone">Everyone</option>
              <option value="contacts">Contacts Only</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Spam & Unknown Contact Filter
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Automatically quarantine suspicious message requests.
              </div>
            </div>
            <select
              value={privacy.spamFilterLevel}
              onChange={(e) =>
                onUpdatePrivacy({
                  spamFilterLevel: e.target.value as PrivacySettings['spamFilterLevel'],
                })
              }
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="standard">Standard</option>
              <option value="strict">Strict Protection</option>
            </select>
          </div>
        </section>

        {/* Smart Notifications */}
        <section className="p-5 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="pb-3 flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-white">
            <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Smart Notifications</span>
          </div>

          <ToggleRow
            label="Message Sound Alerts"
            description="Play a subtle chime when incoming messages arrive."
            checked={notifications.soundEnabled}
            onChange={(v) => onUpdateNotifications({ soundEnabled: v })}
          />
          <ToggleRow
            label="Show Message Previews"
            description="Display sender message text inside incoming alert banners."
            checked={notifications.messagePreview}
            onChange={(v) => onUpdateNotifications({ messagePreview: v })}
          />
          <ToggleRow
            label="Group @Mentions Only"
            description="Only notify for direct replies or mentions in group channels."
            checked={notifications.groupMentionsOnly}
            onChange={(v) => onUpdateNotifications({ groupMentionsOnly: v })}
          />
          <ToggleRow
            label="Quiet Hours (22:00 – 07:00)"
            description="Silence non-urgent notifications overnight."
            checked={notifications.quietHours}
            onChange={(v) => onUpdateNotifications({ quietHours: v })}
          />
        </section>

        {/* Blocked Users & Reset */}
        <section className="p-5 rounded-2xl bg-white dark:bg-[#0F1624] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-white">
            <Lock className="w-4 h-4 text-slate-500" />
            <span>Blocked Contacts ({blockedConversations.length})</span>
          </div>

          {blockedConversations.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No blocked contacts. You can block or report unwanted accounts from any chat info drawer.
            </p>
          ) : (
            <div className="space-y-2">
              {blockedConversations.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                >
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {c.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUnblock(c.id)}
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Restore default sample conversations & contacts
            </span>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Workspace</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

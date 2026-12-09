import React from 'react';
import {
  CircleDot,
  MessageSquare,
  Moon,
  Phone,
  Settings,
  Sun,
  Users,
} from 'lucide-react';
import { NavSection, UserProfile } from '../types/chat';
import { Avatar } from './Avatar';

interface NavRailProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  totalUnread: number;
  isDark: boolean;
  onToggleTheme: () => void;
  currentUser: UserProfile;
  onOpenAccount: () => void;
}

export const NavRail: React.FC<NavRailProps> = ({
  activeSection,
  onSelectSection,
  totalUnread,
  isDark,
  onToggleTheme,
  currentUser,
  onOpenAccount,
}) => {
  const navItems: { id: NavSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'chats',
      label: 'Chats',
      icon: <MessageSquare className="w-5 h-5" />,
      badge: totalUnread,
    },
    {
      id: 'contacts',
      label: 'Contacts',
      icon: <Users className="w-5 h-5" />,
    },
    {
      id: 'stories',
      label: 'Stories',
      icon: <CircleDot className="w-5 h-5" />,
    },
    {
      id: 'calls',
      label: 'Calls',
      icon: <Phone className="w-5 h-5" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <>
      {/* Desktop Left Navigation Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 py-4 bg-white dark:bg-[#0B101B] border-r border-slate-200 dark:border-slate-800/90 select-none z-20"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectSection('chats')}
            title="CONNECT — Your world. Your conversations."
            className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B101B]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </button>

          {/* Navigation Icons */}
          <nav className="flex flex-col items-center gap-2 w-full px-2">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`relative group w-full h-11 rounded-xl flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {item.icon}
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute top-1.5 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono font-semibold tabular-nums flex items-center justify-center leading-none">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme & Profile Controls */}
        <div className="flex flex-col items-center gap-3 w-full px-2">
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            title={`${currentUser.name} (${currentUser.status}) — Account & Profile`}
            aria-label="Open profile and account settings"
            className="rounded-full p-0.5 hover:ring-2 hover:ring-blue-500/60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Avatar
              src={currentUser.avatar}
              name={currentUser.name}
              initials={currentUser.initials}
              colorClass={currentUser.avatarColor}
              size="sm"
              status={currentUser.status}
              showStatus
            />
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (Compact <= 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 h-14 bg-white/95 dark:bg-[#0B101B]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 z-30"
      >
        {navItems.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[48px] h-11 px-2 rounded-lg text-[11px] font-medium transition-colors ${
                active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="whitespace-nowrap">{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute top-0.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};

import React, { useState } from 'react';
import { PresenceStatus } from '../types/chat';

interface AvatarProps {
  src?: string;
  name: string;
  initials: string;
  colorClass?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: PresenceStatus;
  showStatus?: boolean;
  isGroup?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

const STATUS_DOT_CLASSES: Record<PresenceStatus, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-500',
  busy: 'bg-rose-500',
  offline: 'bg-slate-400 dark:bg-slate-600',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  initials,
  colorClass = 'bg-slate-700 text-white',
  size = 'md',
  status,
  showStatus = false,
  isGroup = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(src) && !imgError;

  return (
    <div className={`relative inline-flex shrink-0 select-none ${SIZE_CLASSES[size]}`}>
      {showImage ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover rounded-full border border-slate-200/80 dark:border-slate-700/80"
        />
      ) : (
        <div
          className={`w-full h-full rounded-full flex items-center justify-center font-display font-semibold tracking-tight border border-black/5 dark:border-white/10 ${colorClass}`}
          aria-label={name}
        >
          {isGroup ? (
            <span className="tracking-tight">{initials}</span>
          ) : (
            <span>{initials}</span>
          )}
        </div>
      )}

      {showStatus && status && (
        <span
          title={`Status: ${status}`}
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white dark:ring-[#0F1624] ${
            size === 'xs' || size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'
          } ${STATUS_DOT_CLASSES[status]}`}
        />
      )}
    </div>
  );
};

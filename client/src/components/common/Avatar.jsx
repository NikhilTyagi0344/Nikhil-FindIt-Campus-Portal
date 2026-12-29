import { useState } from 'react';
import { getInitials, resolveImageUrl } from '../../utils/formatters';

/**
 * Renders an uploaded user profile picture with automatic fallback to a
 * color-matched initials badge if no photo exists or fails to load.
 */
export default function Avatar({ user, size = 'md', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeMap = {
    xs: 'h-6 w-6 text-[10px] rounded-md',
    sm: 'h-7 w-7 text-xs rounded-lg',
    md: 'h-10 w-10 text-xs rounded-xl',
    lg: 'h-20 w-20 text-2xl rounded-2xl',
  };
  const sizing = sizeMap[size] || sizeMap.md;
  const imgUrl = user?.avatarImage ? resolveImageUrl(user.avatarImage) : '';

  if (imgUrl && !imgFailed) {
    return (
      <img
        src={imgUrl}
        alt={user?.name || 'User avatar'}
        onError={() => setImgFailed(true)}
        className={`shrink-0 object-cover border border-slate-200 dark:border-slate-700 ${sizing} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-display font-bold text-white ${sizing} ${className}`}
      style={{ backgroundColor: user?.avatarColor || '#4F46E5' }}
    >
      {getInitials(user?.name)}
    </span>
  );
}

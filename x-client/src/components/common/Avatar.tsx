import React from 'react';

interface AvatarProps {
  imageUrl?: string;
  alt?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  clickable?: boolean;
  onClick?: () => void;
}

const sizeClasses: Record<string, string> = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-24 h-24 text-2xl',
};

export default function Avatar({
  imageUrl,
  alt = 'User avatar',
  size = 'md',
  clickable = false,
  onClick,
}: AvatarProps): React.ReactElement {
  const [hasError, setHasError] = React.useState(false);

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-[#202327] flex items-center justify-center text-[#71767B] font-bold overflow-hidden flex-shrink-0 ring-2 ring-transparent hover:ring-[#1D9BF0]/30 transition-all duration-300 cursor-pointer`}
      onClick={clickable ? onClick : undefined}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
    >
      {imageUrl && !hasError ? (
        <img
          src={imageUrl}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <span>{alt.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );
}

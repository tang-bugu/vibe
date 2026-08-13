import React from 'react';

export default function TweetCard({ tweet }: { tweet: any }): React.ReactElement {
  const [liked, setLiked] = React.useState(tweet.isLiked || false);
  const [retweeted, setRetweeted] = React.useState(tweet.isRetweeted || false);
  const [bookmarked, setBookmarked] = React.useState(tweet.isBookmarked || false);
  const [likes, setLikes] = React.useState(tweet.likes || tweet.like_count || 0);
  const [retweets, setRetweets] = React.useState(tweet.retweets || tweet.retweet_count || 0);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatTime = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleLike = (): void => {
    setLiked(!liked);
    setLikes(liked ? likes - 1 : likes + 1);
  };

  const handleRetweet = (): void => {
    setRetweeted(!retweeted);
    setRetweets(retweeted ? retweets - 1 : retweets + 1);
  };

  const handleBookmark = (): void => {
    setBookmarked(!bookmarked);
  };

  return (
    <article className="card p-4 border-b border-[#2F3336] hover:bg-white/[0.02] transition-all duration-300 cursor-pointer">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-[#202327] flex-shrink-0 overflow-hidden">
          {tweet.avatarUrl ? (
            <img src={tweet.avatarUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#71767B] font-bold">
              {tweet.displayName?.charAt(0) || '@'}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-bold text-[#E7E9EA] hover:underline truncate">
              {tweet.displayName || tweet.name}
            </span>
            {tweet.isVerified && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#1D9BF0" className="flex-shrink-0">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h2.9a1.9 1.9 0 00.2-2.26c0-.78-.07-1.53-.2-2.25H12v-4.26h-.32L7.11 12c-.13.72-.2 1.47-.2 2.25s.07 1.53.2 2.25l4.57 4.57h.32v-4.26H12v4.26c.73 0 1.43-.07 2.06-.2l6.5 6.5c-.73.13-1.47.2-2.25.2z"/>
              </svg>
            )}
            <span className="text-[#71767B] text-sm">@{tweet.username || tweet.screen_name}</span>
            <span className="text-[#71767B] text-sm">·</span>
            <time className="text-[#71767B] text-sm hover:underline">
              {formatTime(tweet.createdAt)}
            </time>
          </div>

          {/* Content */}
          <div className="text-[#E7E9EA] text-[15px] leading-normal mt-1 whitespace-pre-wrap break-words">
            {tweet.content || tweet.text}
          </div>

          {/* Media */}
          {tweet.mediaUrls && tweet.mediaUrls.length > 0 && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-[#2F3336]">
              <img
                src={tweet.mediaUrls[0]}
                alt=""
                className="w-full max-h-[500px] object-cover"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-3 max-w-md">
            {/* Reply */}
            <button className="tweet-action-btn group">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
              </svg>
              <span className="text-xs">{formatNumber(tweet.replies || tweet.reply_count || 0)}</span>
            </button>

            {/* Retweet */}
            <button
              className={`tweet-action-btn group ${retweeted ? 'active text-[#00BA7C]' : ''}`}
              onClick={handleRetweet}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88z"/>
                <path d="M16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/>
              </svg>
              <span className="text-xs">{formatNumber(tweet.retweets || tweet.retweet_count || 0)}</span>
            </button>

            {/* Like */}
            <button
              className={`tweet-action-btn like group ${liked ? 'active text-[#F91880]' : ''}`}
              onClick={handleLike}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.45-4.92-.337-6.79C2.948 4.66 4.913 3.5 7.002 3.5c1.477 0 2.922.56 4.118 1.59C12.318 4.06 13.763 3.5 15.24 3.5c2.09 0 4.053 1.16 5.223 3.19 1.113 1.87 1.023 4.29-.379 6.5z"/>
              </svg>
              <span className="text-xs">{formatNumber(tweet.likes || likes)}</span>
            </button>

            {/* Bookmark */}
            <button
              className={`tweet-action-btn group ${bookmarked ? 'active text-[#1D9BF0]' : ''}`}
              onClick={handleBookmark}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z"/>
              </svg>
            </button>

            {/* Share */}
            <button className="tweet-action-btn group">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12v7.5A1.5 1.5 0 005.5 21h3M2 12.5C2 6.91 6.91 2 12.5 2S23 6.91 23 12.5s-4.91 10.5-10.5 10.5M5.5 21c-1.66 0-3-1.34-3-3M16 3v4M19 5l-3-3"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

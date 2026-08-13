import React, { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../services/x-api';
import type { Notification } from '../services/x-api';
import Avatar from '../components/common/Avatar';

export default function Notifications(): React.ReactElement {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await getNotifications();
        setNotifications(data.notifications || []);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const formatTime = (dateStr: string): string => {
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

  const getNotificationIcon = (type: string, unread: boolean) => {
    const bgColor = unread ? 'bg-opacity-20' : 'bg-opacity-10';
    
    switch(type) {
      case 'like':
        return (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#F91880] ${bgColor}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#F91880">
              <path d="M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.45-4.92-.337-6.79C2.948 4.66 4.913 3.5 7.002 3.5c1.477 0 2.922.56 4.118 1.59C12.318 4.06 13.763 3.5 15.24 3.5c2.09 0 4.053 1.16 5.223 3.19 1.113 1.87 1.023 4.29-.379 6.5z"/>
            </svg>
          </div>
        );
      case 'retweet':
        return (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#00BA7C] ${bgColor}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#00BA7C">
              <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"/>
            </svg>
          </div>
        );
      case 'follow':
        return (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#1D9BF0] ${bgColor}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#1D9BF0">
              <path d="M5.651 19h12.698c-.337-1.852-1.189-3.284-2.266-4.599-.532-.662-1.138-1.249-1.796-1.756A5.704 5.704 0 0012 13c-1.794 0-3.403.824-4.482 2.109-.657.507-1.263 1.094-1.795 1.756-1.077 1.315-1.93 2.747-2.267 4.599H5.651zm14.028-8.417c1.148-1.399 1.832-3.136 1.832-5.083C21.511 2.918 19.063.5 16.005.5c-2.533 0-4.736 1.55-5.744 3.792C9.254 2.05 7.051.5 4.518.5 1.46.5 0 2.918 0 5.5c0 1.947.683 3.684 1.832 5.083C.72 12.002 0 13.739 0 15.5c0 2.582 1.46 5 4.518 5 .944 0 1.852-.184 2.697-.517.176 1.138.622 2.203 1.29 3.133l-.778 3.85h10.147l-.778-3.85c.668-.93 1.114-1.995 1.29-3.133.845.333 1.753.517 2.697.517 3.058 0 4.518-2.418 4.518-5 0-1.761-.72-3.498-1.832-4.917zM12 7c1.933 0 3.5 1.567 3.5 3.5S13.933 14 12 14s-3.5-1.567-3.5-3.5S10.067 7 12 7z"/>
            </svg>
          </div>
        );
      default:
        return (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#202327]`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#71767B">
              <circle cx="12" cy="12" r="2"/>
            </svg>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
        <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
          <h1 className="text-xl font-bold">Notifications</h1>
        </header>
        <div className="p-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-[#202327]"/>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-[#202327] rounded"/>
                <div className="h-4 w-1/2 bg-[#202327] rounded"/>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
        <h1 className="text-xl font-bold">Notifications</h1>
      </header>

      <div>
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-[#71767B]">
            <p className="text-xl font-bold mb-2">Nothing to see here</p>
            <p>When someone interacts with you, you&apos;ll find it here.</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 border-b border-[#2F3336] hover:bg-white/[0.02] transition-all duration-300 cursor-pointer ${
                !notif.read ? 'bg-[#1D9BF0]/5' : ''
              }`}
              onClick={() => markNotificationRead(notif.id)}
            >
              <div className="flex gap-3">
                {getNotificationIcon(notif.type, !notif.read)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 text-sm mb-1">
                    <Avatar size="xs" imageUrl={notif.fromUser.avatarUrl} />
                    <span className="font-bold">{notif.fromUser.displayName}</span>
                    <span className="text-[#71767B]">@{notif.fromUser.username}</span>
                    <span className="text-[#71767B]">·</span>
                    <span className="text-[#71767B]">{formatTime(notif.createdAt)}</span>
                  </div>
                  {notif.type === 'follow' ? (
                    <p className="text-[#E7E9EA] text-sm">started following you.</p>
                  ) : notif.tweet ? (
                    <p className="text-[#E7E9EA] text-sm mb-2 line-clamp-2">{notif.tweet?.content}</p>
                  ) : null}
                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-[#1D9BF0] mt-2"/>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

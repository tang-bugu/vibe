import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8005';

// ─── Type Definitions ────────────────────────────────────────────────

export interface Tweet {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  content: string;
  mediaUrls?: string[];
  createdAt: string;
  likes: number;
  retweets: number;
  replies: number;
  bookmarks: number;
  isLiked: boolean;
  isRetweeted: boolean;
  isBookmarked: boolean;
  isVerified?: boolean;
  replyTo?: string;
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bannerUrl?: string;
  bio?: string;
  verified?: boolean;
  followersCount: number;
  followingCount: number;
  tweetsCount: number;
  joinedDate: string;
}

export interface Notification {
  id: string;
  type: 'like' | 'retweet' | 'follow' | 'mention' | 'bookmark';
  fromUser: User;
  tweet?: Tweet;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participant: User;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  mediaUrls?: string[];
  createdAt: string;
}

// ─── HTTP helpers ────────────────────────────────────────────────────

async function get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
  const token = localStorage.getItem('x-auth-token');
  const { data } = await axios.get<T>(`${apiBaseUrl}${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    params,
  });
  return data;
}

async function post<T>(endpoint: string, body?: Record<string, unknown>): Promise<T> {
  const token = localStorage.getItem('x-auth-token');
  const { data } = await axios.post<T>(`${apiBaseUrl}${endpoint}`, body, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return data;
}

// ─── Field Mappers ───────────────────────────────────────────────────

/**
 * Map Flask tweet response → frontend Tweet interface.
 * Flask returns: id/name/username/text/created_at/retweet_count/like_count/reply_count/is_verified
 */
function mapTweet(raw: Record<string, unknown>, avatarUrl = '', isLiked = false, isRetweeted = false, isBookmarked = false): Tweet {
  return {
    id: String(raw.id ?? raw.tweet_rest_id ?? ''),
    userId: String(raw.userId ?? raw.user_id ?? ''),
    username: String(raw.username ?? raw.screen_name ?? ''),
    displayName: String(raw.displayName ?? raw.name ?? ''),
    avatarUrl,
    content: String(raw.content ?? raw.text ?? ''),
    mediaUrls: raw.mediaUrls ? (Array.isArray(raw.mediaUrls) ? raw.mediaUrls : [raw.mediaUrls]) : undefined,
    createdAt: String(raw.createdAt ?? raw.created_at ?? ''),
    likes: Number(raw.likes ?? raw.like_count ?? raw.favorite_count ?? 0),
    retweets: Number(raw.retweets ?? raw.retweet_count ?? 0),
    replies: Number(raw.replies ?? raw.reply_count ?? 0),
    bookmarks: Number(raw.bookmarks ?? raw.bookmark_count ?? 0),
    isLiked,
    isRetweeted,
    isBookmarked,
    isVerified: Boolean(raw.isVerified ?? raw.is_verified ?? false),
    replyTo: raw.replyTo ?? raw.reply_to ? String(raw.replyTo ?? raw.reply_to) : undefined,
  };
}

/**
 * Map Flask user response → frontend User interface.
 * Flask returns: id/name/screen_name/description/followers_count/following_count/status_count/verified/profile_image_url
 */
function mapUser(raw: Record<string, unknown>): User {
  const imgUrl = raw.profile_image_url ?? raw.avatarUrl ?? raw.avatar_url ?? '';
  return {
    id: String(raw.id ?? ''),
    username: String(raw.username ?? raw.screen_name ?? ''),
    displayName: String(raw.displayName ?? raw.name ?? ''),
    avatarUrl: typeof imgUrl === 'string' ? imgUrl.replace('_normal.', '_400x400.') : '',
    bannerUrl: String(raw.bannerUrl ?? raw.banner_url ?? raw.profile_banner_url ?? ''),
    bio: String(raw.bio ?? raw.description ?? ''),
    verified: Boolean(raw.verified ?? raw.is_blue_verified ?? false),
    followersCount: Number(raw.followersCount ?? raw.followers_count ?? 0),
    followingCount: Number(raw.followingCount ?? raw.following_count ?? raw.friends_count ?? 0),
    tweetsCount: Number(raw.tweetsCount ?? raw.status_count ?? raw.tweet_count ?? 0),
    joinedDate: String(raw.joinedDate ?? raw.joined_at ?? raw.created_at ?? ''),
  };
}

// ─── Timeline ────────────────────────────────────────────────────────

export async function getTimeline(): Promise<{ tweets: Tweet[] }> {
  const data = await get<Record<string, unknown>>('/timeline');
  const rawTweets = (data.tweets ?? []) as Record<string, unknown>[];
  return {
    tweets: rawTweets.map(t => mapTweet(t)),
  };
}

// ─── Tweet Actions ───────────────────────────────────────────────────

export async function postTweet(content: string): Promise<Tweet> {
  const resp = await post<Record<string, unknown>>('/tweet', { text: content });
  // Flask returns { success, data: <graphql_response> }
  const raw = ((resp.data as Record<string, unknown>)?.data ?? resp) as Record<string, unknown>;
  return mapTweet(raw);
}

export async function likeTweet(id: string): Promise<void> {
  await post<void>(`/tweet/${id}/like`);
}

export async function retweet(id: string): Promise<void> {
  await post<void>(`/tweet/${id}/retweet`);
}

export async function bookmarkTweet(id: string): Promise<void> {
  await post<void>(`/tweet/${id}/bookmark`);
}

// ─── User ────────────────────────────────────────────────────────────

export async function getUser(username: string): Promise<User | undefined> {
  const raw = await get<Record<string, unknown>>(`/user/${username}`);
  if (!raw || Object.keys(raw).length === 0) return undefined;
  return mapUser(raw);
}

export async function getUserTweets(username: string): Promise<{ tweets: Tweet[] }> {
  const data = await get<Record<string, unknown>>(`/user/${username}/tweets`);
  const rawTweets = (data.tweets ?? []) as Record<string, unknown>[];
  return {
    tweets: rawTweets.map(t => mapTweet(t)),
  };
}

// ─── Search ──────────────────────────────────────────────────────────

export async function searchTweets(query: string): Promise<Tweet[]> {
  const data = await get<Record<string, unknown>>('/search', { q: query });
  const rawTweets = (data.tweets ?? []) as Record<string, unknown>[];
  return rawTweets.map(t => mapTweet(t));
}

export async function searchUsers(query: string): Promise<User[]> {
  const data = await get<Record<string, unknown>>('/search/users', { q: query });
  const rawUsers = (data.users ?? []) as Record<string, unknown>[];
  return rawUsers.map(u => mapUser(u));
}

// ─── Notifications ───────────────────────────────────────────────────

export async function getNotifications(): Promise<{ notifications: Notification[] }> {
  const data = await get<Record<string, unknown>>('/notifications');
  const rawNotifs = (data.notifications ?? []) as Record<string, unknown>[];
  return {
    notifications: rawNotifs.map(n => ({
      id: String(n.id ?? ''),
      type: (n.type ?? 'like') as Notification['type'],
      fromUser: mapUser((n.fromUser ?? n.user ?? {}) as Record<string, unknown>),
      tweet: n.tweet ? mapTweet(n.tweet as Record<string, unknown>) : undefined,
      createdAt: String(n.createdAt ?? n.created_at ?? ''),
      read: Boolean(n.read ?? false),
    })),
  };
}

export async function markNotificationRead(id: string): Promise<void> {
  await post<void>(`/notification/${id}/read`);
}

// ─── DM (Direct Messages) ────────────────────────────────────────────

export async function getConversations(): Promise<Conversation[]> {
  const data = await get<Record<string, unknown>>('/conversations');
  const rawConvs = (data.conversations ?? []) as Record<string, unknown>[];
  return rawConvs.map(c => ({
    id: String(c.id ?? ''),
    participant: mapUser((c.participant ?? c.user ?? {}) as Record<string, unknown>),
    lastMessage: String(c.lastMessage ?? c.last_message ?? ''),
    lastMessageAt: String(c.lastMessageAt ?? c.last_message_at ?? ''),
    unreadCount: Number(c.unreadCount ?? c.unread_count ?? 0),
  }));
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const data = await get<Record<string, unknown>>(`/conversation/${conversationId}/messages`);
  const rawMsgs = (data.messages ?? []) as Record<string, unknown>[];
  return rawMsgs.map(m => ({
    id: String(m.id ?? ''),
    conversationId: String(m.conversationId ?? m.conversation_id ?? conversationId),
    senderId: String(m.senderId ?? m.sender_id ?? ''),
    content: String(m.content ?? ''),
    mediaUrls: m.mediaUrls ? (Array.isArray(m.mediaUrls) ? m.mediaUrls : [m.mediaUrls]) : undefined,
    createdAt: String(m.createdAt ?? m.created_at ?? ''),
  }));
}

export async function sendMessage(conversationId: string, content: string): Promise<Message> {
  const data = await post<Record<string, unknown>>(`/conversation/${conversationId}/message`, { content });
  const raw = (data.data ?? data.message ?? {}) as Record<string, unknown>;
  return {
    id: String(raw.id ?? ''),
    conversationId,
    senderId: 'me',
    content: String(raw.content ?? raw.text ?? content),
    createdAt: String(raw.createdAt ?? raw.created_at ?? new Date().toISOString()),
  };
}

// ─── Bookmarks ───────────────────────────────────────────────────────

export async function getBookmarks(): Promise<Tweet[]> {
  const data = await get<Record<string, unknown>>('/bookmarks');
  const rawTweets = (data.tweets ?? []) as Record<string, unknown>[];
  return rawTweets.map(t => mapTweet(t));
}

// ─── Auth ────────────────────────────────────────────────────────────

export async function login(username: string, _password: string): Promise<{ user: User }> {
  const data = await post<Record<string, unknown>>('/auth/login', { username, password: _password });
  const rawUser = (data.user ?? data) as Record<string, unknown>;
  return {
    user: mapUser(rawUser),
  };
}

export async function logout(): Promise<void> {
  await post<void>('/auth/logout');
}

export async function getAuthStatus(): Promise<{ authenticated: boolean }> {
  return get<{ authenticated: boolean }>('/auth/status');
}

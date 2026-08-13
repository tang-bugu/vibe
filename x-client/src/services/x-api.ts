// Re-export types from real API
export type {
  Tweet,
  User,
  Notification,
  Conversation,
  Message,
} from './real-api';

// Re-export all API functions from real implementation
export {
  getTimeline,
  postTweet,
  likeTweet,
  retweet,
  bookmarkTweet,
  getUser,
  getUserTweets,
  searchTweets,
  searchUsers,
  getNotifications,
  markNotificationRead,
  getConversations,
  getMessages,
  sendMessage,
  getBookmarks,
  login,
  logout,
  getAuthStatus,
} from './real-api';

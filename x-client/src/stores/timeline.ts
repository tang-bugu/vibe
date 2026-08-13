import { create } from 'zustand';
import {
  getTimeline,
  postTweet as apiPostTweet,
  likeTweet as apiLikeTweet,
  retweet as apiRetweet,
  bookmarkTweet as apiBookmarkTweet,
} from '../services/x-api';
import type { Tweet } from '../services/x-api';

interface TimelineState {
  tweets: Tweet[];
  loading: boolean;
  error: string | null;
  fetchTimeline: () => Promise<void>;
  postTweet: (content: string) => Promise<boolean>;
  likeTweet: (tweetId: string) => Promise<void>;
  retweet: (tweetId: string) => Promise<void>;
  bookmarkTweet: (tweetId: string) => Promise<void>;
  clearError: () => void;
}

export const useTimelineStore = create<TimelineState>()((set, get) => ({
  tweets: [],
  loading: false,
  error: null,

  fetchTimeline: async () => {
    set({ loading: true, error: null });
    try {
      const data = await getTimeline();
      const tweets: Tweet[] = (data.tweets || []).map(t => ({
        id: String(t.id),
        userId: String(t.userId),
        username: String(t.username),
        displayName: String(t.displayName),
        avatarUrl: String(t.avatarUrl),
        content: String(t.content),
        mediaUrls: t.mediaUrls,
        createdAt: String(t.createdAt),
        likes: Number(t.likes),
        retweets: Number(t.retweets),
        replies: Number(t.replies),
        bookmarks: Number(t.bookmarks),
        isLiked: Boolean(t.isLiked),
        isRetweeted: Boolean(t.isRetweeted),
        isBookmarked: Boolean(t.isBookmarked),
        isVerified: Boolean(t.isVerified),
        replyTo: t.replyTo,
      }));
      set({ tweets, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch timeline';
      set({ loading: false, error: message });
    }
  },

  postTweet: async (content: string) => {
    try {
      await apiPostTweet(content);
      await get().fetchTimeline();
      return true;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to post tweet';
      set({ error: message });
      return false;
    }
  },

  likeTweet: async (tweetId: string) => {
    try {
      await apiLikeTweet(tweetId);
      set((state) => ({
        tweets: state.tweets.map((tweet) =>
          tweet.id === tweetId
            ? { ...tweet, isLiked: !tweet.isLiked, likes: tweet.isLiked ? tweet.likes - 1 : tweet.likes + 1 }
            : tweet,
        ),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to like tweet';
      set({ error: message });
    }
  },

  retweet: async (tweetId: string) => {
    try {
      await apiRetweet(tweetId);
      set((state) => ({
        tweets: state.tweets.map((tweet) =>
          tweet.id === tweetId
            ? { ...tweet, isRetweeted: !tweet.isRetweeted, retweets: tweet.isRetweeted ? tweet.retweets - 1 : tweet.retweets + 1 }
            : tweet,
        ),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to retweet';
      set({ error: message });
    }
  },

  bookmarkTweet: async (tweetId: string) => {
    try {
      await apiBookmarkTweet(tweetId);
      set((state) => ({
        tweets: state.tweets.map((tweet) =>
          tweet.id === tweetId
            ? { ...tweet, isBookmarked: !tweet.isBookmarked }
            : tweet,
        ),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to bookmark tweet';
      set({ error: message });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

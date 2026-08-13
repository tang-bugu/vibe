import React, { useEffect, useState } from 'react';
import { getBookmarks } from '../services/x-api';
import type { Tweet } from '../services/x-api';
import TweetCard from '../components/timeline/TweetCard';

export default function Bookmarks(): React.ReactElement {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const data = await getBookmarks();
        setTweets(data);
      } catch (err) {
        console.error('Failed to fetch bookmarks:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
        <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
          <h1 className="text-xl font-bold">Bookmarks</h1>
          <p className="text-[#71767B] text-xs">@x_user</p>
        </header>
        <div className="p-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-4 border-b border-[#2F3336] animate-pulse">
              <div className="w-10 h-10 rounded-full bg-[#202327]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-[#202327] rounded" />
                <div className="h-4 w-1/2 bg-[#202327] rounded" />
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
        <h1 className="text-xl font-bold">Bookmarks</h1>
        <p className="text-[#71767B] text-xs">@x_user</p>
      </header>

      {tweets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <h3 className="text-2xl font-bold mb-2">Save posts for later</h3>
          <p className="text-[#71767B] max-w-md">
            Add posts to your Bookmarks page to easily find them again.
          </p>
        </div>
      ) : (
        tweets.map((tweet) => (
          <TweetCard key={tweet.id} tweet={tweet} />
        ))
      )}
    </div>
  );
}

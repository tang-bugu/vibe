import React, { useEffect } from 'react';
import { useTimelineStore } from '../../stores/timeline';
import TweetCard from './TweetCard';

export default function TimelineFeed(): React.ReactElement {
  const { tweets, loading, error, fetchTimeline } = useTimelineStore();

  useEffect(() => {
    fetchTimeline();
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#71767B] mb-4">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4m0 4h.01"/>
        </svg>
        <h3 className="text-xl font-bold mb-2">Something went wrong</h3>
        <p className="text-[#71767B] mb-4">{error}</p>
        <button
          onClick={fetchTimeline}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div>
      {loading && tweets.length === 0 ? (
        Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="p-4 border-b border-[#2F3336] animate-pulse">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-[#202327]"/>
              <div className="flex-1 space-y-3">
                <div className="h-4 w-1/3 bg-[#202327] rounded"/>
                <div className="h-4 w-full bg-[#202327] rounded"/>
                <div className="h-4 w-2/3 bg-[#202327] rounded"/>
              </div>
            </div>
          </div>
        ))
      ) : tweets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <h3 className="text-2xl font-bold mb-2">Welcome to your timeline</h3>
          <p className="text-[#71767B] max-w-md">
            Follow people and topics to see their Posts appear here.
          </p>
        </div>
      ) : (
        <>
          {tweets.map((tweet) => (
            <TweetCard
              key={tweet.id}
              tweet={tweet}
            />
          ))}
          {loading && (
            <div className="py-4">
              <div className="flex justify-center">
                <div className="w-6 h-6 border-2 border-[#1D9BF0] border-t-transparent rounded-full animate-spin"/>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchTweets, searchUsers } from '../services/x-api';
import type { Tweet, User } from '../services/x-api';
import Avatar from '../components/common/Avatar';
import TweetCard from '../components/timeline/TweetCard';

export default function Search(): React.ReactElement {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'top' | 'tweets' | 'people'>('top');
  const [tweetResults, setTweetResults] = useState<Tweet[]>([]);
  const [userResults, setUserResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setHasSearched(true);

    try {
      const [tweets, users] = await Promise.all([
        searchTweets(query),
        searchUsers(query),
      ]);
      setTweetResults(tweets || []);
      setUserResults(users || []);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-2">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-[#E7E9EA] hover:text-[#1D9BF0] transition-all duration-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"/>
            </svg>
          </button>
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71767B]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"/>
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search"
              className="w-full bg-[#202327] rounded-full pl-10 pr-4 py-2.5 text-[#E7E9EA] placeholder-[#71767B] focus:bg-black focus:ring-1 focus:ring-[#1D9BF0] focus:outline-none transition-all duration-300"
            />
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-[#2F3336]">
        {[
          { key: 'top' as const, label: 'Top' },
          { key: 'tweets' as const, label: 'Posts' },
          { key: 'people' as const, label: 'People' },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`flex-1 py-3 text-sm font-medium text-[#71767B] hover:bg-white/5 transition-all duration-300 relative ${
              activeTab === tab.key ? 'text-[#E7E9EA] font-bold' : ''
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-[#1D9BF0] rounded-full"/>
            )}
          </button>
        ))}
      </div>

      {/* Results */}
      <div>
        {loading ? (
          <div className="p-4 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-3 p-4 border-b border-[#2F3336] animate-pulse">
                <div className="w-10 h-10 rounded-full bg-[#202327]"/>
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-[#202327] rounded"/>
                  <div className="h-4 w-1/2 bg-[#202327] rounded"/>
                </div>
              </div>
            ))}
          </div>
        ) : hasSearched ? (
          activeTab === 'people' ? (
            userResults.length > 0 ? (
              userResults.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 p-4 border-b border-[#2F3336] hover:bg-white/[0.02] transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/user/${user.username}`)}
                >
                  <Avatar size="lg" imageUrl={user.avatarUrl} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-bold truncate">{user.displayName}</span>
                      {user.verified && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="#1D9BF0">
                          <path d="M22.038 8.774a2.021 2.021 0 00-1.093-1.315l-1.776-.73a1.01 1.01 0 00-.772.018l-1.594.673c-.37.156-.793.156-1.163 0l-1.312-.554V6.132c0-.414-.336-.75-.75-.75H11.75a.75.75 0 00-.75.75v1.494l-1.312.554c-.37.156-.793.156-1.163 0l-1.594-.673a1.01 1.01 0 00-.772-.018l-1.776.73A2.021 2.021 0 002.83 8.774l-.543 1.627c-.139.414-.052.866.234 1.196l1.117 1.311a1.505 1.505 0 01.37 1.009l-.214 1.737a1.688 1.688 0 00.555 1.424l1.312 1.172a1.707 1.707 0 001.392.387l1.687-.428c.435-.11.898.047 1.192.387l1.093 1.232c.31.349.77.548 1.245.548h1.728c.475 0 .935-.199 1.245-.548l1.093-1.232c.294-.34.757-.497 1.192-.387l1.687.428a1.707 1.707 0 001.392-.387l1.312-1.172a1.688 1.688 0 00.555-1.424l-.214-1.737a1.505 1.505 0 01.37-1.009l1.117-1.311c.286-.33.373-.782.234-1.196l-.543-1.627z"/>
                        </svg>
                      )}
                    </div>
                    <p className="text-[#71767B] text-sm">@{user.username}</p>
                    {user.bio && <p className="text-[#71767B] text-sm mt-1 line-clamp-2">{user.bio}</p>}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-[#71767B]">
                <p className="text-xl font-bold mb-2">No people found</p>
              </div>
            )
          ) : (
            tweetResults.length > 0 ? (
              tweetResults.map((tweet) => (
                <TweetCard
                  key={tweet.id}
                  tweet={tweet}
                />
              ))
            ) : (
              <div className="p-8 text-center text-[#71767B]">
                <p className="text-xl font-bold mb-2">No results</p>
                <p>Try searching for something else.</p>
              </div>
            )
          )
        ) : (
          <div className="p-8 text-center text-[#71767B]">
            <p className="text-xl font-bold mb-2">Search for posts, people, or topics</p>
            <p>Enter a search term above to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUser, getUserTweets } from '../services/x-api';
import type { User, Tweet } from '../services/x-api';
import Avatar from '../components/common/Avatar';

export default function Profile(): React.ReactElement {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<User | null>(null);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [activeTab, setActiveTab] = useState<'tweets' | 'replies' | 'likes'>('tweets');
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!username) return;
      try {
        const [user, userTweetsData] = await Promise.all([
          getUser(username),
          getUserTweets(username),
        ]);
        setProfile(user || null);
        setTweets(userTweetsData?.tweets || []);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [username]);

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
        <div className="h-[200px] bg-[#202327]"/>
        <div className="px-4 pb-4">
          <div className="flex flex-col items-center -mt-16 mb-3">
            <div className="w-24 h-24 rounded-full bg-[#202327] animate-pulse mb-3"/>
            <div className="h-6 w-40 bg-[#202327] rounded animate-pulse mb-2"/>
            <div className="h-4 w-24 bg-[#202327] rounded animate-pulse mb-4"/>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336] flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold mb-2">User not found</h2>
          <p className="text-[#71767B]">This account doesn&apos;t exist or has been deactivated.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-2">
        <div className="flex items-center gap-6">
          <Link to="/">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"/>
            </svg>
          </Link>
          <div>
            <h2 className="text-xl font-bold">{profile.displayName}</h2>
            <p className="text-[#71767B] text-sm">{formatNumber(profile.tweetsCount)} posts</p>
          </div>
        </div>
      </header>

      {/* Banner */}
      <div className="h-[200px] bg-gradient-to-br from-[#1D9BF0] via-[#7831c2] to-[#F91880] relative">
        {profile.avatarUrl && (
          <img
            src={profile.avatarUrl}
            alt="Banner"
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
        )}
      </div>

      {/* Profile Info */}
      <div className="px-4 pb-4">
        <div className="flex justify-between items-start -mt-16 mb-3">
          <Avatar size="xl" imageUrl={profile.avatarUrl} alt={profile.displayName} />
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => setIsFollowing(!isFollowing)}
              className={`btn-secondary text-sm px-6 ${isFollowing ? 'border-[#2F3336] bg-white/5' : 'border-[#2F3336]'}`}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button className="w-9 h-9 rounded-full border border-[#2F3336] flex items-center justify-center hover:bg-white/5 transition-all duration-300">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M1.751 6c0-1.103.896-2 2-2h13c1.104 0 2 .897 2 2v.251h-15V6zm15 1.751V18c0 1.104-.896 2-2 2H3.751c-1.104 0-2-.896-2-2V7.751h19zm-2 6H5.751v6h12v-6z"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-1">
            <h2 className="text-xl font-bold">{profile.displayName}</h2>
            {profile.verified && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#1D9BF0">
                <path d="M22.038 8.774a2.021 2.021 0 00-1.093-1.315l-1.776-.73a1.01 1.01 0 00-.772.018l-1.594.673c-.37.156-.793.156-1.163 0l-1.312-.554V6.132c0-.414-.336-.75-.75-.75H11.75a.75.75 0 00-.75.75v1.494l-1.312.554c-.37.156-.793.156-1.163 0l-1.594-.673a1.01 1.01 0 00-.772-.018l-1.776.73A2.021 2.021 0 002.83 8.774l-.543 1.627c-.139.414-.052.866.234 1.196l1.117 1.311a1.505 1.505 0 01.37 1.009l-.214 1.737a1.688 1.688 0 00.555 1.424l1.312 1.172a1.707 1.707 0 001.392.387l1.687-.428c.435-.11.898.047 1.192.387l1.093 1.232c.31.349.77.548 1.245.548h1.728c.475 0 .935-.199 1.245-.548l1.093-1.232c.294-.34.757-.497 1.192-.387l1.687.428a1.707 1.707 0 001.392-.387l1.312-1.172a1.688 1.688 0 00.555-1.424l-.214-1.737a1.505 1.505 0 01.37-1.009l1.117-1.311c.286-.33.373-.782.234-1.196l-.543-1.627z"/>
              </svg>
            )}
          </div>
          <p className="text-[#71767B] text-sm">@{profile.username}</p>
        </div>

        {profile.bio && (
          <p className="text-[#E7E9EA] mb-3 whitespace-pre-wrap leading-relaxed">{profile.bio}</p>
        )}

        <div className="flex items-center gap-4 text-[#71767B] text-sm mb-4">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 4V3h2v1h6V3h2v1h1.5C19.89 4 21 5.12 21 6.5v12c0 1.38-1.11 2.5-2.5 2.5h-13C4.12 21 3 19.88 3 18.5v-12C3 5.12 4.12 4 5.5 4H7zm0 2H5.5c-.27 0-.5.22-.5.5v12c0 .28.23.5.5.5h13c.28 0 .5-.22.5-.5v-12c0-.28-.22-.5-.5-.5H17v1h-2V6H9v1H7V6zm0 6h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z"/>
          </svg>
          <span>Joined {profile.joinedDate ? new Date(profile.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}</span>
        </div>

        <div className="flex gap-4 text-sm mb-4">
          <span className="hover:underline cursor-pointer">
            <span className="font-bold">{formatNumber(profile.followersCount)}</span>{' '}
            <span className="text-[#71767B]">Followers</span>
          </span>
          <span className="hover:underline cursor-pointer">
            <span className="font-bold">{formatNumber(profile.followingCount)}</span>{' '}
            <span className="text-[#71767B]">Following</span>
          </span>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#2F3336]">
          {[
            { key: 'tweets' as const, label: 'Posts' },
            { key: 'replies' as const, label: 'Replies' },
            { key: 'likes' as const, label: 'Likes' },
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
      </div>

      {/* Tweets */}
      <div>
        {activeTab === 'tweets' && tweets.length > 0 ? (
          tweets.map((tweet) => (
            <div key={tweet.id} className="p-4 border-b border-[#2F3336] hover:bg-white/[0.02] transition-all duration-300">
              <p className="text-[#E7E9EA]">{tweet.content}</p>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-[#71767B]">
            <p className="text-xl font-bold mb-2">No posts yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

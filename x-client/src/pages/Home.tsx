import React, { useState } from 'react';
import ComposeBox from '../components/compose/ComposeBox';
import TimelineFeed from '../components/timeline/TimelineFeed';

export default function Home(): React.ReactElement {
  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336]">
        <div className="h-[53px] flex items-center px-4">
          <h1 className="text-xl font-bold">Home</h1>
        </div>
        <div className="flex">
          <button
            className="flex-1 h-[53px] font-bold text-[#71767B] hover:bg-white/5 transition-all duration-300 relative"
            onClick={() => setActiveTab('for-you')}
          >
            For you
            {activeTab === 'for-you' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-[#1D9BF0] rounded-full"/>
            )}
          </button>
          <button
            className="flex-1 h-[53px] font-bold text-[#71767B] hover:bg-white/5 transition-all duration-300 relative"
            onClick={() => setActiveTab('following')}
          >
            Following
            {activeTab === 'following' && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-[#1D9BF0] rounded-full"/>
            )}
          </button>
        </div>
      </header>

      {/* Compose Box */}
      <ComposeBox />

      {/* Timeline Feed */}
      <div>
        <TimelineFeed />
      </div>
    </div>
  );
}

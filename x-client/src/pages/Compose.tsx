import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimelineStore } from '../stores/timeline';
import Avatar from '../components/common/Avatar';

export default function Compose(): React.ReactElement {
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const { postTweet, loading } = useTimelineStore();
  const MAX_CHARS = 280;
  const remainingChars = MAX_CHARS - content.length;
  const isOverLimit = remainingChars < 0;

  const handleSubmit = async (): Promise<void> => {
    if (!content.trim() || isOverLimit) return;
    const success = await postTweet(content.trim());
    if (success) {
      setContent('');
      navigate('/');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Escape') {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/5 transition-all duration-300"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.001l-1.414 1.415 5.586 5.586H2v2h12.172l-5.586 5.585L12 22l8-8-8-7.999z"/>
            </svg>
          </button>
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || isOverLimit || loading}
            className="btn-primary text-sm px-5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </header>

      {/* Compose Area */}
      <div className="p-4">
        <div className="flex gap-3">
          <Avatar size="md" />
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, MAX_CHARS))}
              onKeyDown={handleKeyDown}
              placeholder="What is happening?!"
              className="input-field resize-none min-h-[150px] text-xl placeholder-[#71767B]"
              autoFocus
            />
            {content && (
              <div className="flex items-center justify-between pt-3 border-t border-[#2F3336] mt-3">
                <div className="flex items-center gap-1">
                  <button className="text-[#1D9BF0] hover:bg-[#1D9BF0]/10 p-2 rounded-full transition-all duration-300">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v13c0 .276.22.5.5.5h13c.28 0 .5-.224.5-.5v-13c0-.276-.22-.5-.5-.5h-13zM18 10.819a1.25 1.25 0 11-2.499.002A1.25 1.25 0 0118 10.819zM15.5 7.5a1 1 0 11-2 0 1 1 0 012 0zM16 15.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"/>
                    </svg>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {remainingChars >= 0 && (
                    <span className={`text-sm font-medium ${remainingChars <= 20 ? 'text-[#FFA91C]' : 'text-[#71767B]'}`}>
                      {remainingChars}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

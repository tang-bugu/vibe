import React, { useState, useCallback, useRef } from 'react';
import { useTimelineStore } from '../../stores/timeline';
import Avatar from '../common/Avatar';

export default function ComposeBox(): React.ReactElement {
  const [content, setContent] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { postTweet } = useTimelineStore();

  const MAX_CHARS = 280;
  const remainingChars = MAX_CHARS - content.length;
  const isOverLimit = remainingChars < 0;
  const isNearLimit = remainingChars <= 20 && remainingChars >= 0;

  const handleSubmit = useCallback(async () => {
    if (!content.trim() || isOverLimit) return;
    await postTweet(content.trim());
    setContent('');
    setIsFocused(false);
  }, [content, isOverLimit, postTweet]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    const newValue = e.target.value;
    if (newValue.length <= MAX_CHARS) {
      setContent(newValue);
    }
  };

  return (
    <div className="flex gap-3 p-4 border-b border-[#2F3336]">
      <Avatar size="md" />
      <div className="flex-1">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => !content && setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="What is happening?!"
          className="input-field resize-none min-h-[52px] bg-transparent text-xl placeholder-[#71767B]"
          rows={isFocused ? 3 : 1}
        />
        {(isFocused || content) && (
          <div className="flex items-center justify-between pt-3 border-t border-[#2F3336] mt-3">
            <div className="flex items-center gap-1">
              <button className="text-[#1D9BF0] hover:bg-[#1D9BF0]/10 p-2 rounded-full transition-all duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 5.5C3 4.119 4.119 3 5.5 3h13C19.881 3 21 4.119 21 5.5v13c0 1.381-1.119 2.5-2.5 2.5h-13C4.119 21 3 19.881 3 18.5v-13zM5.5 5c-.276 0-.5.224-.5.5v9.086l3-3 3 3 5-5 3 3V5.5c0-.276-.224-.5-.5-.5h-13zM19 19.086l-3-3-5 5H5.5c-.28 0-.5-.224-.5-.5v-6.086l3-3 3 3 5-5 3 3v6.086c0 .276-.224.5-.5.5h-3.5z"/>
                </svg>
              </button>
              <button className="text-[#1D9BF0] hover:bg-[#1D9BF0]/10 p-2 rounded-full transition-all duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zM4 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8-8-3.582-8-8zm8-4a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H7a1 1 0 110-2h3V9a1 1 0 011-1z"/>
                </svg>
              </button>
              <button className="text-[#1D9BF0] hover:bg-[#1D9BF0]/10 p-2 rounded-full transition-all duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 5.5C3 4.119 4.12 3 5.5 3h13C19.88 3 21 4.119 21 5.5v13c0 1.381-1.12 2.5-2.5 2.5h-13C4.12 21 3 19.881 3 18.5v-13zM5.5 5c-.28 0-.5.224-.5.5v13c0 .276.22.5.5.5h13c.28 0 .5-.224.5-.5v-13c0-.276-.22-.5-.5-.5h-13zM18 10.819a1.25 1.25 0 11-2.499.002A1.25 1.25 0 0118 10.819zM15.5 7.5a1 1 0 11-2 0 1 1 0 012 0zM16 15.5a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"/>
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-3">
              {remainingChars >= 0 && (
                <span className={`text-sm font-medium ${isNearLimit ? 'text-[#FFA91C]' : 'text-[#71767B]'}`}>
                  {remainingChars}
                </span>
              )}
              <button
                onClick={handleSubmit}
                disabled={!content.trim() || isOverLimit}
                className="btn-primary text-sm px-4 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

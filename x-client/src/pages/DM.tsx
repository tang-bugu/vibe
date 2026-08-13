import React, { useState, useEffect, useRef } from 'react';
import { getConversations, getMessages, sendMessage } from '../services/x-api';
import type { Conversation, Message } from '../services/x-api';
import Avatar from '../components/common/Avatar';

export default function DM(): React.ReactElement {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await getConversations();
        setConversations(data);
        if (data.length > 0) {
          setSelectedConversation(data[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      const fetchMessages = async () => {
        try {
          const data = await getMessages(selectedConversation);
          setMessages(data);
        } catch (err) {
          console.error('Failed to fetch messages:', err);
        }
      };
      fetchMessages();
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || !selectedConversation) return;
    try {
      const msg = await sendMessage(selectedConversation, inputValue.trim());
      setMessages(prev => [...prev, msg]);
      setInputValue('');
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (dateStr: string): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
        <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
          <h1 className="text-xl font-bold">Messages</h1>
        </header>
        <div className="p-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-[#202327]"/>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 bg-[#202327] rounded"/>
                <div className="h-3 w-48 bg-[#202327] rounded"/>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const selectedConv = conversations.find(c => c.id === selectedConversation);

  return (
    <div className="min-h-screen max-w-[600px] ml-[275px] border-r border-[#2F3336]">
      <header className="sticky top-0 z-10 glass border-b border-[#2F3336] px-4 py-3">
        <h1 className="text-xl font-bold">Messages</h1>
      </header>

      <div className="flex h-[calc(100vh-53px)]">
        {/* Conversation List */}
        <div className={`w-full md:w-[35%] border-r border-[#2F3336] ${selectedConversation ? 'hidden md:block' : ''}`}>
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-[#71767B]">
              <p className="text-xl font-bold mb-2">No messages yet</p>
              <p>Start a conversation!</p>
            </div>
          ) : (
            <div className="divide-y divide-[#2F3336]">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-white/[0.02] transition-all duration-300 text-left ${
                    selectedConversation === conv.id ? 'bg-white/5' : ''
                  }`}
                  onClick={() => setSelectedConversation(conv.id)}
                >
                  <Avatar size="lg" imageUrl={conv.participant.avatarUrl} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm truncate">{conv.participant.displayName}</span>
                      {conv.lastMessageAt && (
                        <span className="text-[#71767B] text-xs">{formatTime(conv.lastMessageAt)}</span>
                      )}
                    </div>
                    <p className="text-[#71767B] text-sm truncate">
                      {conv.unreadCount > 0 ? `${conv.unreadCount} new` : conv.lastMessage}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#1D9BF0] flex-shrink-0"/>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message Thread */}
        <div className={`flex-1 flex flex-col ${!selectedConversation ? 'hidden md:flex' : ''}`}>
          {selectedConversation && selectedConv ? (
            <>
              {/* Conversation Header */}
              <div className="flex items-center gap-3 p-4 border-b border-[#2F3336]">
                <button
                  className="md:hidden text-[#71767B] hover:text-[#E7E9EA] transition-all duration-300"
                  onClick={() => setSelectedConversation(null)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"/>
                  </svg>
                </button>
                <Avatar size="md" imageUrl={selectedConv.participant.avatarUrl} />
                <div>
                  <p className="font-bold text-sm">{selectedConv.participant.displayName}</p>
                  <p className="text-[#71767B] text-xs">@{selectedConv.participant.username}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => {
                  const isMe = msg.senderId === 'me';
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          isMe
                            ? 'bg-[#1D9BF0] text-white'
                            : 'bg-[#202327] text-[#E7E9EA]'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMe ? 'text-white/70' : 'text-[#71767B]'}`}>
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef}/>
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-[#2F3336]">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Start a new message"
                    className="input-field bg-[#202327] rounded-full px-4 py-3 flex-1"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputValue.trim()}
                    className="btn-primary text-sm px-5 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-[#71767B]">
              <div className="text-center">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor" className="mx-auto mb-4 opacity-50">
                  <path d="M1.75 6.5q0-.3.1-.6.1-.3.3-.5.2-.2.5-.3.3-.1.6-.1h15q.3 0 .6.1.3.1.5.3.2.2.3.5.1.3.1.6v11q0 .3-.1.6-.1.3-.3.5-.2.2-.5.3-.3.1-.6.1H9.7l-4.45 2.84q-.1.07-.21.06-.12-.01-.2-.12-.08-.1-.06-.22.02-.12.12-.2L5.75 18H1.75q-.3 0-.6-.1-.3-.1-.5-.3-.2-.2-.3-.5-.1-.3-.1-.6v-11zm2 0v11h15v-11h-15zm2 2h3q.4 0 .7.3t.3.7-.3.7-.7.3H5.75v2.5h3q.4 0 .7.3t.3.7-.3.7-.7.3h-3q-.4 0-.7-.3t-.3-.7.3-.7.7-.3H5.75V8.5z"/>
                </svg>
                <p className="text-xl font-bold mb-2">Select a conversation</p>
                <p>Choose from your existing conversations or start a new one.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

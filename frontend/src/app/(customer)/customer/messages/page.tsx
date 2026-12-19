'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Send,
  MessageCircle,
  User,
  Music2,
  Phone,
  CheckCheck,
} from 'lucide-react';
import { chatApi, API_BASE } from '@/lib/api';
import { useAuthStore } from '@/store';
import type { Conversation, Message } from '@/types';

function MessagesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeParamId = searchParams.get('conversation_id');
  const { user, tokens } = useAuthStore();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(activeParamId || null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [loading, setLoading] = useState(true);

  const socketRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversation list
  useEffect(() => {
    if (!user || !tokens?.access_token) {
      router.push('/login');
      return;
    }

    chatApi
      .list(tokens.access_token)
      .then((res: any) => {
        const items = res.items || [];
        setConversations(items);
        if (!activeConvId && items.length > 0) {
          setActiveConvId(items[0].id);
        }
      })
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, [user, tokens]);

  // Load active conversation messages and establish WebSocket connection
  useEffect(() => {
    if (!activeConvId || !tokens?.access_token) return;

    chatApi
      .messages(activeConvId, tokens.access_token)
      .then((res: any) => setMessages(res.items || []))
      .catch(() => setMessages([]));

    // Connect WebSocket
    const wsUrl = `${API_BASE.replace(/^http/, 'ws')}/ws/chat/${activeConvId}?token=${tokens.access_token}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const newMsg: Message = JSON.parse(event.data);
        setMessages((prev) => [...prev, newMsg]);
      } catch {}
    };

    socketRef.current = ws;

    return () => {
      ws.close();
    };
  }, [activeConvId, tokens]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim()) return;

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ content: inputContent }));
      setInputContent('');
    } else {
      alert('Connecting to chat server... please wait.');
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="min-h-screen pt-20 pb-12 bg-[#090D16] text-white px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto h-[78vh] bg-[#151D2B] rounded-3xl shadow-2xl border border-[#263247] flex overflow-hidden">
        {/* Left: Conversation List */}
        <div className={`w-full md:w-80 border-r border-[#263247] flex flex-col ${activeConvId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-[#263247]">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#0084FF]" />
              Conversations
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#263247]/50">
            {conversations.length > 0 ? (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full p-4 text-left flex items-start gap-3 hover:bg-[#090D16]/60 transition-colors ${
                    activeConvId === conv.id ? 'bg-[#0084FF]/10 border-l-2 border-[#0084FF]' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-[#090D16] border border-[#263247] text-[#0084FF] font-black flex items-center justify-center flex-shrink-0 text-sm">
                    {conv.other_party?.[0] || 'D'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-white truncate block">
                      {conv.other_party}
                    </span>
                    <p className="text-xs text-[#A1A1AA] truncate mt-0.5">
                      {conv.last_message || 'Start conversation...'}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center p-8 text-[#A1A1AA] text-xs">
                No active conversations. Tap &quot;In-App Chat&quot; on any DJ profile to start talking.
              </div>
            )}
          </div>
        </div>

        {/* Right: Message Thread */}
        <div className={`flex-1 flex flex-col bg-[#090D16] ${!activeConvId ? 'hidden md:flex' : 'flex'}`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-[#263247] bg-[#151D2B] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveConvId(null)}
                    className="md:hidden text-xs text-[#0084FF] font-bold"
                  >
                    &larr; Back
                  </button>
                  <div className="w-9 h-9 rounded-xl bg-[#090D16] border border-[#263247] text-[#0084FF] font-bold flex items-center justify-center text-xs">
                    {activeConversation.other_party?.[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {activeConversation.other_party}
                    </h3>
                    <span className="text-[11px] text-[#0084FF] font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0084FF]" />
                      Direct DJ Support Channel
                    </span>
                  </div>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${
                          isMe
                            ? 'bg-[#0084FF] text-[#FFFFFF] font-semibold rounded-br-none shadow-md shadow-[#0084FF]/10'
                            : 'bg-[#151D2B] text-white border border-[#263247] rounded-bl-none'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-[#A1A1AA] mt-1 px-1 flex items-center gap-1 font-mono">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMe && <CheckCheck className="w-3 h-3 text-[#0084FF]" />}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-[#263247] bg-[#151D2B] flex gap-2">
                <input
                  type="text"
                  placeholder="Type your message about event requirements..."
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-[#263247] bg-[#090D16] text-white placeholder-[#A1A1AA]/50 text-xs sm:text-sm outline-none focus:border-[#0084FF]"
                />
                <button
                  type="submit"
                  disabled={!inputContent.trim()}
                  className="p-3 bg-[#0084FF] text-[#FFFFFF] rounded-xl shadow-md hover:bg-[#60B1FF] transition-colors disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#A1A1AA]">
              <MessageCircle className="w-16 h-16 opacity-30 mb-3 text-[#0084FF]" />
              <p className="text-sm">Select a conversation to start messaging the DJ owner.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center bg-[#090D16] text-white">Loading chat...</div>}>
      <MessagesContent />
    </Suspense>
  );
}

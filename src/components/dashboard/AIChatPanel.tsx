'use client';

import React, { useRef, useEffect } from 'react';
import FormattedText from '@/components/shared/FormattedText';

export interface DashboardChatMessage {
  role: 'user' | 'assistant';
  content: string;
  source?: string;
}

interface AIChatPanelProps {
  cityLabel: string;
  messages: DashboardChatMessage[];
  chatInput: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const SUGGESTIONS = [
  'How can I protect my kids from smog?',
  'Best indoor plants for air purification?',
  'Should I exercise outdoors today?',
  'How to reduce my household emissions?',
];

export default function AIChatPanel({
  cityLabel,
  messages,
  chatInput,
  loading,
  onInputChange,
  onSubmit,
}: AIChatPanelProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <section className="glass-card flex flex-col" style={{ height: '600px' }} aria-label="VāyuGuard AI Chat">
      <div className="p-4 border-b border-white/10 flex items-center space-x-2">
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-sm"
        >
          🤖
        </div>
        <div>
          <h2 className="font-semibold text-white text-sm">VāyuGuard AI Assistant</h2>
          <p className="text-xs text-gray-400">Context-aware of {cityLabel} AQI</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="text-center py-8 space-y-4">
            <p aria-hidden="true" className="text-3xl">
              🛡️
            </p>
            <p className="text-gray-300 text-sm">
              Ask anything about protecting your kids, indoor air hacks, or low-emission swaps!
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onInputChange(suggestion)}
                  className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-200 hover:bg-white/10 hover:text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'user'
                  ? 'bg-emerald-500/20 text-emerald-100 border border-emerald-500/25'
                  : 'bg-white/5 text-gray-200 border border-white/10'
              }`}
            >
              {msg.role === 'assistant' ? (
                <>
                  <FormattedText text={msg.content} />
                  {msg.source && (
                    <p className="text-xs text-gray-400 mt-2">
                      Engine: {msg.source === 'gemini' ? 'Google Gemini AI' : 'VāyuGuard Risk Engine'}
                    </p>
                  )}
                </>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start" role="status" aria-label="AI is generating response">
            <div className="bg-white/5 rounded-2xl px-4 py-3 border border-white/10">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={onSubmit} className="p-4 border-t border-white/10">
        <div className="flex space-x-2">
          <label htmlFor="ai-chat-input" className="sr-only">
            Ask VāyuGuard AI
          </label>
          <input
            id="ai-chat-input"
            type="text"
            value={chatInput}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Ask about smog safety, indoor air, or routines..."
            className="flex-1 bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !chatInput.trim()}
            className="px-4 py-3 rounded-xl bg-emerald-500 text-white font-medium text-sm hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Send
          </button>
        </div>
      </form>
    </section>
  );
}

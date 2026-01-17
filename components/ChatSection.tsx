
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { generateChatResponse } from '../services/gemini';

const ChatSection: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am Aura Spark. I can help you research topics with real-time web search, analyze images, or brainstorm creative ideas. How can I assist you today?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [useReasoning, setUseReasoning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !image) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      image: image || undefined,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setImage(null);
    setIsLoading(true);

    const assistantId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isThinking: useReasoning
    }]);

    try {
      let fullContent = '';
      const response = await generateChatResponse(
        input, 
        userMessage.image, 
        (chunk) => {
          fullContent += chunk;
          setMessages(prev => prev.map(m => 
            m.id === assistantId ? { ...m, content: fullContent, isThinking: false } : m
          ));
        },
        useReasoning
      );

      setMessages(prev => prev.map(m => 
        m.id === assistantId ? { 
          ...m, 
          content: response.text, 
          groundingSources: response.groundingSources,
          isThinking: false
        } : m
      ));
    } catch (err) {
      setMessages(prev => prev.map(m => 
        m.id === assistantId ? { ...m, content: "Sorry, I encountered an error processing that request.", isThinking: false } : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full px-4 pt-4">
      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 pb-24 scroll-smooth pr-2"
      >
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'bg-white/5 border border-white/10 text-gray-200'
            }`}>
              {m.image && (
                <img src={m.image} alt="User upload" className="max-w-xs rounded-lg mb-3 border border-white/10" />
              )}
              {m.isThinking && (
                <div className="flex items-center gap-2 text-blue-400 text-sm font-medium mb-2 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  Analyzing and reasoning...
                </div>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              
              {m.groundingSources && m.groundingSources.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-2">Sources</p>
                  <div className="flex flex-wrap gap-2">
                    {m.groundingSources.slice(0, 3).map((s, idx) => (
                      <a 
                        key={idx} 
                        href={s.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-blue-400 truncate max-w-[200px]"
                      >
                        {s.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4">
        <div className="relative bg-[#0d1117] border border-white/10 rounded-2xl p-2 shadow-2xl">
          {image && (
            <div className="absolute -top-16 left-0 bg-gray-900 border border-white/10 p-1 rounded-lg flex items-center gap-2">
              <img src={image} className="w-12 h-12 object-cover rounded" />
              <button onClick={() => setImage(null)} className="text-red-400 p-1 hover:bg-red-400/10 rounded">✕</button>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <label className="p-2 cursor-pointer hover:bg-white/5 rounded-xl transition-colors">
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              <span className="text-xl">🖼️</span>
            </label>
            
            <button 
              onClick={() => setUseReasoning(!useReasoning)}
              className={`p-2 rounded-xl transition-all ${useReasoning ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500 hover:bg-white/5'}`}
              title="Deep Reasoning Mode"
            >
              <span className="text-xl">🧠</span>
            </button>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-white py-3 resize-none max-h-32 text-sm"
              rows={1}
            />

            <button
              onClick={handleSend}
              disabled={isLoading || (!input.trim() && !image)}
              className={`p-3 rounded-xl transition-all ${
                isLoading || (!input.trim() && !image) 
                  ? 'bg-gray-800 text-gray-600' 
                  : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSection;

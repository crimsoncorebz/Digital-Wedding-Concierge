import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Heart, Info, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Message } from './types';
import { getChatResponse } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: "Welcome to our wedding celebration! I'm your digital concierge. Please tell me your name or how you are related to the couple, and I'll help you find your seat.",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await getChatResponse(input, history);
      
      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "I'm sorry, I'm having a bit of trouble connecting. Could you try again?",
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error("Error getting chat response:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "I apologize, but I encountered an error. Please try again in a moment.",
        timestamp: Date.now(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-burgundy-light text-burgundy-dark font-serif flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8 max-w-2xl"
      >
        <div className="flex justify-center mb-4">
          <img src="/logo.png" alt="Wedding Logo" className="w-24 h-24 object-contain" />
        </div>
        <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-2 text-burgundy-dark">
          The Wedding of <span className="italic">Benedict & Jia Yin</span>
        </h1>
        <p className="text-burgundy uppercase tracking-[0.2em] text-sm font-sans font-semibold">
          Digital Concierge & Seating Guide
        </p>
      </motion.header>

      {/* Chat Container */}
      <main className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-burgundy/5 border border-burgundy/10 overflow-hidden flex flex-col h-[600px]">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-burgundy/10">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' ? 'bg-burgundy text-white' : 'bg-burgundy-light text-burgundy'
                  }`}>
                    {msg.role === 'user' ? <User size={16} /> : <img src="/logo.png" alt="Logo" className="w-4 h-4 object-contain" />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-burgundy text-white rounded-br-none' 
                      : 'bg-burgundy-light text-burgundy-dark rounded-bl-none border border-burgundy/10'
                  }`}>
                    <div className="markdown-body">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start items-center gap-2"
            >
              <div className="w-8 h-8 rounded-full bg-burgundy-light flex items-center justify-center">
                <img src="/logo.png" alt="Logo" className="w-4 h-4 object-contain animate-pulse" />
              </div>
              <div className="bg-burgundy-light p-3 rounded-2xl rounded-bl-none border border-burgundy/10">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-burgundy rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-burgundy rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-burgundy rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-burgundy-light/30 border-t border-burgundy/10">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Enter your name or relationship..."
              className="w-full bg-white border border-burgundy/20 rounded-full py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-burgundy focus:border-transparent transition-all font-sans text-sm"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-3 bg-burgundy text-white rounded-full hover:bg-burgundy-dark disabled:opacity-50 disabled:hover:bg-burgundy transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-center text-[10px] text-burgundy mt-3 uppercase tracking-widest font-sans opacity-60">
            Assisting you with love and care
          </p>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-burgundy text-xs font-sans space-y-2">
        <div className="flex items-center justify-center gap-4">
          <span className="flex items-center gap-1"><Info size={12} /> Search by full name</span>
          <span className="flex items-center gap-1"><MessageSquare size={12} /> Ask for "Cousins" or "Friends"</span>
        </div>
        <p>© 2026 Benedict & Jia Yin's Wedding</p>
      </footer>
    </div>
  );
}

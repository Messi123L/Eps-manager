
import React, { useState, useEffect, useRef } from 'react';
import { createChatSession, sendMessageStream } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, Bot, User, Loader2, Sparkles, AlertCircle, MessageSquare } from 'lucide-react';
import { Chat, GenerateContentResponse } from '@google/genai';
import { translations } from '../translations';

const ChatBot: React.FC = () => {
  // Assuming 'fr' as default for internal component logic, but UI should ideally receive lang props.
  // For this update, I will hardcode keys to access translations or use a simple hook if context was available.
  // I'll stick to 'fr' defaults in text but use the keys for structure.
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Quick prompts
  const quickPrompts = [
    "Idée d'échauffement original",
    "Règles du Ultimate Frisbee",
    "Adapter pour élève dispensé",
    "Critères éval Badminton"
  ];

  useEffect(() => {
    // Initialize chat session on mount
    try {
      chatSessionRef.current = createChatSession();
      setMessages([{
        role: 'model',
        text: "Bonjour ! Je suis votre assistant EPS. Comment puis-je vous aider aujourd'hui ? Je peux créer des exercices, expliquer des règles ou adapter des séances.",
        timestamp: new Date()
      }]);
    } catch (err) {
      setError("Impossible d'initialiser le chat. Vérifiez votre clé API.");
      console.error(err);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || !chatSessionRef.current || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // Optimistic update for bot message container
      setMessages(prev => [...prev, {
        role: 'model',
        text: '',
        timestamp: new Date()
      }]);

      const streamResult = await sendMessageStream(chatSessionRef.current, userMessage.text);
      
      let fullText = '';
      
      for await (const chunk of streamResult) {
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text || '';
        fullText += chunkText;
        
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage.role === 'model') {
            lastMessage.text = fullText;
          }
          return newMessages;
        });
      }

    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de la communication avec Gemini.");
      setMessages(prev => prev.filter(m => m.text !== ''));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
         <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Sparkles className="text-blue-500" />
            Assistant Pédagogique
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Expertise EPS • Adaptation • Réglementation
          </p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white' : 'bg-white text-blue-600 border border-blue-100'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={18} />}
              </div>
              
              <div className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-700 border border-gray-100 rounded-tl-none'
              }`}>
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {msg.text || (isLoading && idx === messages.length - 1 ? <div className="flex gap-1 h-5 items-center"><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span></div> : '')}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions Overlay (Only if few messages) */}
        {messages.length < 3 && !isLoading && (
          <div className="px-4 pb-2 bg-slate-50/50">
            <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wider ml-1">Suggestions</p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(prompt)}
                  className="bg-white border border-gray-200 hover:border-blue-300 hover:text-blue-600 text-gray-600 text-xs py-2 px-3 rounded-full transition-all shadow-sm hover:shadow-md whitespace-nowrap"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="absolute bottom-20 left-4 right-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 text-sm shadow-lg z-10 animate-slide-up">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex gap-2 relative items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Posez une question..."
              className="flex-1 resize-none py-3 px-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 pr-12 text-sm max-h-32 min-h-[48px]"
              disabled={isLoading}
              rows={1}
              style={{ minHeight: '48px' }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className={`mb-1 p-3 rounded-xl transition-all ${
                !input.trim() || isLoading 
                  ? 'text-gray-300 bg-gray-100' 
                  : 'text-white bg-blue-600 hover:bg-blue-700 shadow-md'
              }`}
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;

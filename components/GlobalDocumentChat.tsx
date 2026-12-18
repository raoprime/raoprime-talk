import React, { useState, useRef, useEffect } from 'react';
import { UploadedDocument, ChatMessage } from '../types';
import { GoogleGenAI } from "@google/genai";
import { getActiveGeminiApiKey, requestApiKeySetup } from '../services/apiKeyService';
import { Send, ChevronLeft, FileText, CheckSquare, Square } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { loadAllDocuments } from '../services/documentStorage';

interface Props {
  onClose: () => void;
}

export default function GlobalDocumentChat({ onClose }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'init',
    sender: 'ai',
    text: "I am the Global Intelligence Engine. I can compare multiple documents, summarize across reports, or search for information across all your uploaded PDFs. Select the documents below and ask a question.",
    timestamp: Date.now()
  }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [docs, setDocs] = useState<UploadedDocument[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadAllDocuments().then(all => {
      setDocs(all);
      setSelectedDocIds(new Set(all.map(d => d.id))); // Select all by default
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleDoc = (id: string) => {
    const newSet = new Set(selectedDocIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedDocIds(newSet);
  };

  const handleSend = async () => {
    if (!input.trim() || selectedDocIds.size === 0) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const apiKey = getActiveGeminiApiKey();
      if (!apiKey) {
        requestApiKeySetup('Add your personal Gemini API key to compare documents.');
        throw new Error('Please add your personal Gemini API key to continue.');
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const selectedDocs = docs.filter(d => selectedDocIds.has(d.id));
      
      const docParts = selectedDocs.map(d => ({
        inlineData: {
          mimeType: d.mimeType || 'application/pdf',
          data: d.dataUrl.split(',')[1]
        }
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          {
            role: 'user',
            parts: [
              ...docParts,
              { text: `You are analyzing ${selectedDocs.length} documents: ${selectedDocs.map(d => d.filename).join(', ')}. \n\nUser Question: ${userMsg.text}` }
            ]
          }
        ],
        config: {
          systemInstruction: "You are the RAOPRIME TALK Master Document Intelligence Engine. You are analyzing multiple documents. Cite the specific document name and page number when stating facts. If comparing, highlight differences clearly.",
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: 'minimal' as any }
        }
      });

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response.text || "I couldn't analyze the documents.",
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMsg]);
      
    } catch (error: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `**Error:** ${error.message}`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-app)] flex flex-col max-w-md mx-auto border-x border-white/5 shadow-2xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-[var(--bg-app)]">
        <button onClick={onClose} className="p-2 -ml-2 text-neutral-400 hover:text-white rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-white">Compare & Analyze</h2>
      </div>

      <div className="p-3 border-b border-white/5 overflow-x-auto whitespace-nowrap bg-[#111]">
        <p className="text-xs text-neutral-400 mb-2 px-1">Select documents to include:</p>
        <div className="flex gap-2">
          {docs.map(doc => (
            <button 
              key={doc.id}
              onClick={() => toggleDoc(doc.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                selectedDocIds.has(doc.id) 
                  ? 'bg-blue-600/20 border-blue-500/50 text-blue-300' 
                  : 'bg-[var(--bg-surface-hover)] border-white/10 text-neutral-400 hover:bg-[#222]'
              }`}
            >
              {selectedDocIds.has(doc.id) ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
              <span className="truncate max-w-[120px]">{doc.filename}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              msg.sender === 'user' 
                ? 'bg-blue-600 text-white rounded-br-sm' 
                : 'bg-[var(--bg-surface-hover)] text-neutral-200 border border-white/5 rounded-bl-sm'
            }`}>
              <div className="prose prose-invert prose-sm max-w-none">
                <MarkdownRenderer content={msg.text} />
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[var(--bg-surface-hover)] border border-white/5 rounded-2xl px-4 py-3 text-neutral-400 text-sm">
              Analyzing selected documents...
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-[var(--bg-app)] border-t border-white/5 shrink-0">
        <div className="flex items-center gap-2 bg-[var(--bg-surface)] border border-white/10 rounded-xl px-3 py-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Compare these documents..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-white"
            disabled={isTyping}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping || selectedDocIds.size === 0}
            className="p-1.5 bg-blue-600 text-white rounded-lg disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

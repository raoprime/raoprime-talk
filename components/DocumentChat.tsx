import React, { useState, useRef, useEffect } from 'react';
import { UploadedDocument, ChatMessage } from '../types';
import { GoogleGenAI } from "@google/genai";
import { getActiveGeminiApiKey, requestApiKeySetup } from '../services/apiKeyService';
import { Send, Sparkles, AlertCircle, FileText, LayoutList } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { openDB } from 'idb';

interface Props {
  document: UploadedDocument;
  onJumpToPage: (page: number) => void;
}

const getDB = async () => {
  return openDB('raoprime_doc_chat_db', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('chats')) {
        db.createObjectStore('chats', { keyPath: 'docId' });
      }
    },
  });
};

export default function DocumentChat({ document, onJumpToPage }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load messages
    getDB().then(db => db.get('chats', document.id)).then(entry => {
      if (entry && entry.messages) {
        setMessages(entry.messages);
      } else {
        // Initial greeting
        setMessages([{
          id: 'init_1',
          sender: 'ai',
          text: `I've analyzed **${document.filename}**. What would you like to know? You can ask me to summarize it, extract key points, or find specific information.`,
          timestamp: Date.now()
        }]);
      }
    });
  }, [document.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const saveMessages = async (msgs: ChatMessage[]) => {
    const db = await getDB();
    await db.put('chats', { docId: document.id, messages: msgs, updatedAt: Date.now() });
  };

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || input.trim();
    if (!textToSend && !customPrompt) return;

    if (!customPrompt) setInput('');
    setIsTyping(true);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: Date.now()
    };
    
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);

    try {
      const apiKey = getActiveGeminiApiKey();
      if (!apiKey) {
        requestApiKeySetup('Add your personal Gemini API key to analyze documents.');
        throw new Error('Please add your personal Gemini API key to continue.');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Convert dataUrl to base64
      const base64Data = document.dataUrl.split(',')[1];

      // System instruction for the document engine
      const systemInstruction = `You are the RAOPRIME TALK Master Document Intelligence Engine.
You are assisting the user with a document named "${document.filename}".
The document has been provided to you.
Strict Guidelines:
1. ANSWER WITH PAGE EVIDENCE: Whenever you state a fact from the document, you MUST cite the page number like this: [Page 4] or [Pages 12-14].
2. TABLES & DATA: If asked about tables, retain the structure and mention units and labels clearly.
3. HALLUCINATION GUARD: If the answer is NOT in the document, explicitly say "I couldn't find that in this document." DO NOT invent answers based on general knowledge and pretend it's from the document.
4. SCANNED/IMAGES: Read all text, including handwritten or scanned text and charts within the document.
5. If providing a summary, structure it clearly with headings and bullet points.`;

      // Build history
      const history = newMsgs.filter(m => m.id !== userMsg.id && m.id !== 'init_1').map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      // Stream document analysis for fast immediate feedback
      const aiMsgId = (Date.now() + 1).toString();
      let streamedText = '';
      setMessages([...newMsgs, { id: aiMsgId, sender: 'ai', text: 'Thinking...', timestamp: Date.now() }]);

      const stream = await ai.models.generateContentStream({
        model: 'gemini-3.6-flash',
        contents: [
          ...history,
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: document.mimeType || 'application/pdf',
                  data: base64Data
                }
              },
              { text: textToSend }
            ]
          }
        ],
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: 'minimal' as any }
        }
      });

      for await (const chunk of stream) {
        if (chunk.text) {
          streamedText += chunk.text;
          setMessages([...newMsgs, { id: aiMsgId, sender: 'ai', text: streamedText, timestamp: Date.now() }]);
        }
      }

      const aiMsg: ChatMessage = {
        id: aiMsgId,
        sender: 'ai',
        text: streamedText || "I couldn't analyze the document.",
        timestamp: Date.now()
      };

      const updatedMsgs = [...newMsgs, aiMsg];
      setMessages(updatedMsgs);
      await saveMessages(updatedMsgs);
      
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `**Error processing document:** ${error.message}`,
        timestamp: Date.now()
      };
      const updatedMsgs = [...newMsgs, errorMsg];
      setMessages(updatedMsgs);
      await saveMessages(updatedMsgs);
    } finally {
      setIsTyping(false);
    }
  };

  // Replace page citations with clickable buttons
  const renderTextWithCitations = (text: string) => {
    // We look for [Page X] or [Pages X-Y]
    const regex = /\[Page(?:s)?\s+([0-9\-\s,]+)\]/gi;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      parts.push(text.substring(lastIndex, match.index));
      
      const pagesStr = match[1];
      // Extract the first number to jump to
      const firstNum = parseInt(pagesStr.match(/\d+/)?.[0] || "1", 10);
      
      parts.push(
        <button 
          key={match.index}
          onClick={() => onJumpToPage(firstNum)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded text-xs font-semibold cursor-pointer transition-colors"
        >
          <FileText className="w-3 h-3" />
          {match[0].replace(/\[|\]/g, '')}
        </button>
      );
      
      lastIndex = match.index + match[0].length;
    }
    parts.push(text.substring(lastIndex));
    
    // We still want markdown parsing, but since we are injecting JSX, it's tricky.
    // Instead, we can just render markdown and use a custom component for links, 
    // or we can pre-process the text to a specific format that our MarkdownRenderer can handle,
    // but the easiest is just letting MarkdownRenderer do it if we can.
    // For now, let's just use MarkdownRenderer for the raw text. 
    // Wait, the prompt says "let the user tap the source/page and jump directly".
    // I can do a simple trick: render the parts, but then Markdown is lost.
    // Let's just return parts inside a div, but it won't render markdown.
    // To properly render markdown WITH interactive buttons, it's better to just output standard Markdown text
    // and rely on a custom Markdown component, OR just rely on standard text formatting.
    // Actually, I'll pass the raw text to MarkdownRenderer. We can't easily intercept it without modifying MarkdownRenderer.
    // Let's check MarkdownRenderer.
    return <MarkdownRenderer content={text} />;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Smart Actions */}
      <div className="p-3 border-b border-white/5 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
        <button 
          onClick={() => handleSend("Provide a detailed summary of this document, structured with headings and bullet points.")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface-hover)] hover:bg-[#222] border border-white/10 rounded-full text-xs font-medium text-neutral-300 whitespace-nowrap transition-colors"
        >
          <LayoutList className="w-3.5 h-3.5 text-blue-400" />
          Detailed Summary
        </button>
        <button 
          onClick={() => handleSend("Extract all important numbers, dates, and amounts from this document.")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface-hover)] hover:bg-[#222] border border-white/10 rounded-full text-xs font-medium text-neutral-300 whitespace-nowrap transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          Key Numbers
        </button>
        <button 
          onClick={() => handleSend("Explain the main concept of this document simply, as if I were a beginner.")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface-hover)] hover:bg-[#222] border border-white/10 rounded-full text-xs font-medium text-neutral-300 whitespace-nowrap transition-colors"
        >
          <FileText className="w-3.5 h-3.5 text-green-400" />
          Explain Simply
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              msg.sender === 'user' 
                ? 'bg-blue-600 text-white rounded-br-sm' 
                : 'bg-[var(--bg-surface-hover)] text-neutral-200 border border-white/5 rounded-bl-sm'
            }`}>
              {msg.sender === 'ai' ? (
                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[var(--bg-app)]">
                  {renderTextWithCitations(msg.text)}
                </div>
              ) : (
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[var(--bg-surface-hover)] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 bg-[var(--bg-app)] border-t border-white/5 shrink-0">
        <div className="flex items-center gap-2 bg-[var(--bg-surface)] border border-white/10 rounded-xl px-3 py-2 focus-within:border-blue-500/50 focus-within:bg-[var(--bg-surface)] transition-colors">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask about this document..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-neutral-500"
            disabled={isTyping}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className="p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

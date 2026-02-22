import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Zap, 
  BrainCircuit, 
  Terminal,
  Copy,
  Check,
  ChevronRight,
  Wand2,
  PenTool,
  Code,
  Trash2,
  Settings2,
  Sliders,
  Loader2,
  Sparkles,
  Paperclip,
  Mic,
  Plus,
  LayoutGrid,
  Cloud,
  Undo2,
  Redo2
} from 'lucide-react';
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { sendMessageStream, type ChatMessage, type ModelType, type ModelConfig, type ChatSession } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { SUGGESTIONS, CODE_ACTIONS } from '../constants/suggestions';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ChatProps {
  modelType: ModelType;
  setModelType: (type: ModelType) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  currentSession: ChatSession | null;
  onUpdateMessages: (messages: ChatMessage[]) => void;
}

const CodeBlock = ({ node, inline, className, children, ...props }: any) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  const onCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <code className={cn("bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono", className)} {...props}>
        {children}
      </code>
    );
  }

  return (
    <div className="relative group/code my-6 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10">
        <span className="text-[10px] font-mono uppercase tracking-wider text-black/40 dark:text-white/40">
          {match ? match[1] : 'code'}
        </span>
        <button
          onClick={onCopy}
          className="flex items-center gap-1.5 px-2 py-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-md text-[10px] font-medium text-black/60 dark:text-white/60 transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={match ? match[1] : 'text'}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: '1rem',
          fontSize: '0.85rem',
          lineHeight: '1.5',
          backgroundColor: 'transparent',
        }}
        {...props}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  );
};

export const Chat: React.FC<ChatProps> = ({ 
  modelType, 
  setModelType, 
  isSidebarOpen, 
  setIsSidebarOpen,
  currentSession,
  onUpdateMessages
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(currentSession?.messages || []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selectedMessageIndex, setSelectedMessageIndex] = useState<number | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasManuallyAdjusted, setHasManuallyAdjusted] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  // Undo/Redo State
  const [history, setHistory] = useState<{messages: ChatMessage[], modelType: ModelType}[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isUndoRedoing = useRef(false);

  // Initial history
  useEffect(() => {
    setHistory([{ messages: currentSession?.messages || [], modelType }]);
    setHistoryIndex(0);
  }, [currentSession?.id]);

  const addToHistory = (newMessages: ChatMessage[], newModelType: ModelType) => {
    if (isUndoRedoing.current) return;
    
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      const last = newHistory[newHistory.length - 1];
      if (last && JSON.stringify(last.messages) === JSON.stringify(newMessages) && last.modelType === newModelType) {
        return prev;
      }
      const updatedHistory = [...newHistory, { messages: [...newMessages], modelType: newModelType }];
      // Limit history size
      if (updatedHistory.length > 50) return updatedHistory.slice(1);
      return updatedHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  };

  const undo = () => {
    if (historyIndex > 0) {
      isUndoRedoing.current = true;
      const prevState = history[historyIndex - 1];
      setMessages(prevState.messages);
      setModelType(prevState.modelType);
      setHistoryIndex(historyIndex - 1);
      setTimeout(() => { isUndoRedoing.current = false; }, 100);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      isUndoRedoing.current = true;
      const nextState = history[historyIndex + 1];
      setMessages(nextState.messages);
      setModelType(nextState.modelType);
      setHistoryIndex(historyIndex + 1);
      setTimeout(() => { isUndoRedoing.current = false; }, 100);
    }
  };

  // Model Config State
  const [config, setConfig] = useState<ModelConfig>({
    temperature: 0.7,
    topP: 0.9
  });

  // Update config defaults when modelType changes, unless manually adjusted
  useEffect(() => {
    if (!hasManuallyAdjusted) {
      const defaults: Record<ModelType, ModelConfig> = {
        fast: { temperature: 0.7, topP: 0.9 },
        pro: { temperature: 0.7, topP: 0.9 },
        thinking: { temperature: 0.7, topP: 0.9 },
        creative: { temperature: 1.2, topP: 0.95 },
        code: { temperature: 0.2, topP: 0.9 }
      };
      setConfig(defaults[modelType]);
    }
    if (!isUndoRedoing.current) {
      addToHistory(messages, modelType);
    }
  }, [modelType, hasManuallyAdjusted]);

  const resetConfig = () => {
    setHasManuallyAdjusted(false);
    const defaults: Record<ModelType, ModelConfig> = {
      fast: { temperature: 0.7, topP: 0.9 },
      pro: { temperature: 0.7, topP: 0.9 },
      thinking: { temperature: 0.7, topP: 0.9 },
      creative: { temperature: 1.2, topP: 0.95 },
      code: { temperature: 0.2, topP: 0.9 }
    };
    setConfig(defaults[modelType]);
  };
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync with current session
  useEffect(() => {
    setMessages(currentSession?.messages || []);
  }, [currentSession?.id]);

  // Notify parent of message changes
  useEffect(() => {
    onUpdateMessages(messages);
    if (messages.length > 0) {
      setLastSaved(new Date());
    }
  }, [messages]);

  const scrollToBottom = (force = false) => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    // Increased threshold slightly and added a check for whether we are already very close to bottom
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 150;
    
    if (force || isAtBottom) {
      // Use 'auto' behavior during loading/streaming for better performance and reliability
      // Use 'smooth' only when the user explicitly sends a message (force)
      scrollContainerRef.current.scrollTo({
        top: scrollHeight,
        behavior: force ? 'smooth' : 'auto'
      });
    }
  };

  const prevMessagesLength = useRef(messages.length);

  useEffect(() => {
    const isNewMessage = messages.length > prevMessagesLength.current;
    const isUserMessage = messages.length > 0 && messages[messages.length - 1].role === 'user';
    
    // Force scroll if it's a new message or specifically a user message
    scrollToBottom(isNewMessage || isUserMessage);
    
    prevMessagesLength.current = messages.length;
  }, [messages]);

  useEffect(() => {
    if (!scrollContainerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      scrollToBottom();
    });

    resizeObserver.observe(scrollContainerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const handleSuggestion = (e: any) => {
      handleSend(e.detail);
    };
    window.addEventListener('send-suggestion', handleSuggestion);
    return () => window.removeEventListener('send-suggestion', handleSuggestion);
  }, [messages, isLoading, modelType, config]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history, isLoading]);

  const handleSend = async (overrideInput?: string) => {
    const messageContent = overrideInput || input;
    if (!messageContent.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: messageContent };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    addToHistory(newMessages, modelType);
    
    if (!overrideInput) setInput('');
    setIsLoading(true);
    if (isSidebarOpen) setIsSidebarOpen(false);
    if (isSettingsOpen) setIsSettingsOpen(false);

    let assistantContent = '';
    const assistantMessage: ChatMessage = { 
      role: 'model', 
      content: '', 
      modelType 
    };
    
    setMessages(prev => [...prev, assistantMessage]);

    try {
      const stream = sendMessageStream(messageContent, messages, modelType, config);
      
      let isFirstChunk = true;
      for await (const chunk of stream) {
        if (isFirstChunk) {
          isFirstChunk = false;
        }
        
        // Typing effect: process chunk character by character
        const chars = chunk.split('');
        for (const char of chars) {
          assistantContent += char;
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = { 
              ...assistantMessage, 
              content: assistantContent 
            };
            return newMessages;
          });
          
          // Natural typing delay: slightly varied
          const delay = Math.random() * 10 + 2; 
          if (chars.length > 1) await new Promise(r => setTimeout(r, delay));
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { 
          ...assistantMessage, 
          content: 'Xin lỗi, đã có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại.' 
        };
        return newMessages;
      });
    } finally {
      setIsLoading(false);
      // Add final assistant message to history
      setMessages(prev => {
        addToHistory(prev, modelType);
        return prev;
      });
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const clearChat = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử chat?')) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Model Selection Bar */}
      <div className="flex items-center justify-between gap-2 p-3 bg-white/50 dark:bg-black/20 border-b border-black/5 dark:border-white/5 backdrop-blur-sm px-4 md:px-6">
        <div className="flex items-center gap-2">
          {[
            { id: 'fast', icon: Zap, color: 'text-amber-500', label: 'Fast' },
            { id: 'pro', icon: Bot, color: 'text-indigo-500', label: 'Pro' },
            { id: 'thinking', icon: BrainCircuit, color: 'text-emerald-500', label: 'Think' },
            { id: 'creative', icon: PenTool, color: 'text-pink-500', label: 'Creative' },
            { id: 'code', icon: Code, color: 'text-blue-500', label: 'Code' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setModelType(m.id as ModelType)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all hover:scale-105 active:scale-95",
                modelType === m.id 
                  ? "bg-white dark:bg-white/10 shadow-sm text-black dark:text-white ring-1 ring-black/5 dark:ring-white/10" 
                  : "text-black/50 dark:text-white/40 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5"
              )}
            >
              <m.icon className={cn("w-3.5 h-3.5", modelType === m.id && m.color)} />
              <span className="hidden lg:inline">{m.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-xl p-1 mr-2">
            <button
              onClick={undo}
              disabled={historyIndex <= 0 || isLoading}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                historyIndex > 0 && !isLoading
                  ? "text-black/60 dark:text-white/60 hover:bg-white dark:hover:bg-white/10 hover:shadow-sm"
                  : "text-black/20 dark:text-white/10 cursor-not-allowed"
              )}
              title="Hoàn tác (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1 || isLoading}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                historyIndex < history.length - 1 && !isLoading
                  ? "text-black/60 dark:text-white/60 hover:bg-white dark:hover:bg-white/10 hover:shadow-sm"
                  : "text-black/20 dark:text-white/10 cursor-not-allowed"
              )}
              title="Làm lại (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {lastSaved && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 text-[10px] text-emerald-500/60 font-medium animate-in fade-in slide-in-from-right-2">
              <Cloud className="w-3 h-3" />
              <span>Đã lưu {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={cn(
              "p-2 rounded-xl transition-colors text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white",
              isSettingsOpen && "bg-black/5 dark:bg-white/5 text-black dark:text-white"
            )}
            title="Cấu hình model"
          >
            <Settings2 className="w-4 h-4" />
          </button>
          <button 
            onClick={clearChat}
            className="p-2 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors text-black/40 dark:text-white/40 hover:text-red-500 group"
            title="Xóa lịch sử chat"
          >
            <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white dark:bg-[#0d0d0d] border-b border-black/5 dark:border-white/5 overflow-hidden"
          >
            <div className="p-4 md:px-6 max-w-4xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-black/40 dark:text-white/40">Cấu hình mô hình: {modelType}</h3>
                <button 
                  onClick={resetConfig}
                  className="text-[10px] font-medium text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                >
                  Đặt lại mặc định
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-black/60 dark:text-white/60 flex items-center gap-2">
                      <Sliders className="w-3 h-3" />
                      Temperature: {config.temperature}
                    </label>
                    <span className="text-[10px] text-black/30 dark:text-white/30">Sáng tạo vs Chính xác</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="2" step="0.1" 
                    value={config.temperature}
                    onChange={(e) => {
                      setHasManuallyAdjusted(true);
                      setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }));
                    }}
                    className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-black/60 dark:text-white/60 flex items-center gap-2">
                      <Sliders className="w-3 h-3" />
                      Top P: {config.topP}
                    </label>
                    <span className="text-[10px] text-black/30 dark:text-white/30">Đa dạng ngôn từ</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="1" step="0.05" 
                    value={config.topP}
                    onChange={(e) => {
                      setHasManuallyAdjusted(true);
                      setConfig(prev => ({ ...prev, topP: parseFloat(e.target.value) }));
                    }}
                    className="w-full h-1.5 bg-black/5 dark:bg-white/5 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth"
      >
        <div className="max-w-4xl mx-auto w-full">
          {messages.length === 0 ? (
            <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-20 h-20 bg-black/5 dark:bg-white/5 rounded-3xl flex items-center justify-center"
              >
                <Terminal className="w-10 h-10 text-black/20 dark:text-white/20" />
              </motion.div>
              <div className="space-y-2">
                <h2 className="text-2xl font-light tracking-tight dark:text-white">Chào mừng bạn đến với DevAssist</h2>
                <p className="text-black/40 dark:text-white/40 text-sm max-w-md mx-auto">
                  Trợ lý lập trình AI đa năng. Chọn mô hình phù hợp và bắt đầu trò chuyện.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-8">
                {[
                  "Viết component React cho một landing page",
                  "Giải thích cách hoạt động của useEffect",
                  "Tạo layout bento grid bằng Tailwind CSS",
                  "Viết một bài thơ về lập trình viên"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="text-left p-4 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl text-sm hover:border-black/20 dark:hover:border-white/20 transition-all hover:shadow-sm flex items-center justify-between group dark:text-white/80"
                  >
                    {suggestion}
                    <ChevronRight className="w-4 h-4 text-black/20 dark:text-white/20 group-hover:text-black/40 dark:group-hover:text-white/40 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 pb-12">
              <AnimatePresence initial={false}>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    onClick={() => setSelectedMessageIndex(idx === selectedMessageIndex ? null : idx)}
                    className={cn(
                      "flex gap-4 cursor-pointer transition-all",
                      msg.role === 'user' ? "flex-row-reverse" : "flex-row",
                      selectedMessageIndex === idx && "scale-[1.01]"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 shadow-sm",
                      msg.role === 'user' 
                        ? "bg-black dark:bg-white text-white dark:text-black" 
                        : "bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
                    )}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>
                    
                    <div className={cn(
                      "max-w-[85%] space-y-2",
                      msg.role === 'user' ? "items-end" : "items-start"
                    )}>
                      {msg.modelType && (
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-black/30 dark:text-white/30 mb-1">
                          {msg.modelType} mode
                        </div>
                      )}
                      
                      <div className={cn(
                        "p-4 rounded-2xl text-sm leading-relaxed relative group transition-all duration-200",
                        msg.role === 'user' 
                          ? "bg-black dark:bg-white text-white dark:text-black rounded-tr-none hover:bg-black/90 dark:hover:bg-white/90" 
                          : "bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-tl-none shadow-sm hover:border-black/10 dark:hover:border-white/10 dark:text-white",
                        selectedMessageIndex === idx && "selected-glow"
                      )}>
                        <div className={cn(
                          "markdown-body",
                          isLoading && idx === messages.length - 1 && msg.role === 'model' && "typing-cursor"
                        )}>
                          {msg.content === '' && isLoading && idx === messages.length - 1 ? (
                            <div className="flex items-center gap-1 py-2">
                              <motion.div 
                                animate={{ scale: [1, 1.2, 1] }} 
                                transition={{ repeat: Infinity, duration: 1 }}
                                className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                              />
                              <motion.div 
                                animate={{ scale: [1, 1.2, 1] }} 
                                transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                                className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                              />
                              <motion.div 
                                animate={{ scale: [1, 1.2, 1] }} 
                                transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                                className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                              />
                            </div>
                          ) : (
                            <Markdown components={{ code: CodeBlock }}>
                              {msg.content}
                            </Markdown>
                          )}
                        </div>
                        
                        {msg.role === 'model' && msg.content && (
                          <div className="flex items-center gap-2 absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(msg.content, idx);
                              }}
                              className="p-1.5 bg-black/5 dark:bg-white/10 rounded-lg hover:bg-black/10 dark:hover:bg-white/20"
                              title="Copy response"
                            >
                              {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-black/40 dark:text-white/40" />}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Code Actions */}
                      {msg.role === 'model' && msg.content && msg.content.includes('```') && !isLoading && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {CODE_ACTIONS.map((action) => (
                            <button
                              key={action.label}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSend(`${action.action}\n\nDựa trên mã này:\n${msg.content}`);
                              }}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl text-[10px] font-medium text-black/60 dark:text-white/60 hover:bg-black/10 dark:hover:bg-white/10 hover:text-black dark:hover:text-white hover:scale-105 active:scale-95 transition-all shadow-sm hover:shadow-md"
                            >
                              <Wand2 className="w-3 h-3" />
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 md:p-6 bg-white dark:bg-[#0a0a0a] border-t border-black/5 dark:border-white/5">
        <div className="max-w-4xl mx-auto">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                alert(`Đã chọn file: ${file.name}`);
              }
            }}
          />
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full bg-[#f9f9f9] dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl px-6 py-4 flex items-center justify-between min-h-[60px]"
              >
                <div className="flex items-center gap-3">
                  <div className="relative flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                    <Sparkles className="w-2 h-2 text-indigo-500 absolute animate-pulse" />
                  </div>
                  <span className="text-sm font-medium text-black/60 dark:text-white/60 animate-pulse">
                    Đang tạo phản hồi...
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-black/30 dark:text-white/30">
                    {modelType} model active
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="input"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="relative flex items-end gap-2"
              >
                <div className="relative flex-1 group">
                  <div className="absolute left-3 bottom-3 flex items-center gap-0.5 z-10">
                    <button 
                      className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-black/40 dark:text-white/40 transition-all hover:text-indigo-500 dark:hover:text-indigo-400"
                      title="Thêm"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-black/40 dark:text-white/40 transition-all hover:text-indigo-500 dark:hover:text-indigo-400"
                      title="Ghi âm"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-black/40 dark:text-white/40 transition-all hover:text-indigo-500 dark:hover:text-indigo-400"
                      title="Chế độ"
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <div className="w-[1px] h-4 bg-black/5 dark:bg-white/10 mx-1" />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-black/40 dark:text-white/40 transition-all hover:text-indigo-500 dark:hover:text-indigo-400"
                      title="Tải file"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                  </div>

                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Nhập yêu cầu của bạn tại đây..."
                    className="w-full bg-[#f9f9f9] dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl px-6 py-4 pl-40 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/30 transition-all resize-none min-h-[60px] max-h-[200px] dark:text-white shadow-sm"
                    rows={1}
                  />
                  
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isLoading}
                    className={cn(
                      "absolute right-3 bottom-3 w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-sm",
                      input.trim() && !isLoading 
                        ? "bg-indigo-500 text-white hover:bg-indigo-600 hover:scale-105 active:scale-95 shadow-indigo-500/20" 
                        : "bg-black/5 dark:bg-white/5 text-black/20 dark:text-white/10 cursor-not-allowed"
                    )}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </footer>
    </div>
  );
};

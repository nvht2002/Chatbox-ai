/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Code2, 
  Trash2,
  Lightbulb,
  Moon,
  Sun,
  Sparkles,
  X,
  History,
  Plus,
  User,
  Folder,
  Settings,
  LogOut,
  Mail,
  Shield,
  Briefcase,
  ChevronRight
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'motion/react';
import { SUGGESTIONS } from './constants/suggestions';
import { Chat } from './components/Chat';
import { LoginModal } from './components/LoginModal';
import { type ModelType, type ChatSession } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [modelType, setModelType] = useState<ModelType>('fast');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'suggestions' | 'history' | 'user'>('suggestions');
  const [userSubTab, setUserSubTab] = useState<'profile' | 'projects'>('profile');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => {
    const saved = localStorage.getItem('devassist_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('devassist_sessions');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(() => {
    const saved = localStorage.getItem('devassist_current_session_id');
    return saved || null;
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem('devassist_sessions', JSON.stringify(sessions));
    }, 1000); // Debounce save to localStorage
    return () => clearTimeout(timeoutId);
  }, [sessions]);

  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem('devassist_current_session_id', currentSessionId);
    } else {
      localStorage.removeItem('devassist_current_session_id');
    }
  }, [currentSessionId]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('devassist_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('devassist_user');
    }
  }, [user]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'Cuộc hội thoại mới',
      messages: [],
      modelType: 'fast',
      timestamp: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setIsSidebarOpen(false);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.filter(s => s.id !== id));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
    }
  };

  const clearAllSessions = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử trò chuyện?')) {
      setSessions([]);
      setCurrentSessionId(null);
    }
  };

  const updateSessionMessages = (id: string, messages: any[]) => {
    setSessions(prev => prev.map(s => {
      if (s.id === id) {
        // Update title from first user message if it's still default
        let title = s.title;
        if (title === 'Cuộc hội thoại mới' && messages.length > 0) {
          const firstUserMsg = messages.find(m => m.role === 'user');
          if (firstUserMsg) {
            title = firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? '...' : '');
          }
        }
        return { ...s, messages, title, timestamp: Date.now() };
      }
      return s;
    }));
  };

  return (
    <div className="flex flex-col h-screen bg-[#f5f5f5] dark:bg-[#0a0a0a] transition-colors duration-300">
      {/* Header */}
      <header className="h-16 border-b border-black/5 dark:border-white/5 bg-white dark:bg-[#0a0a0a] flex items-center justify-between px-6 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black dark:bg-white rounded-xl flex items-center justify-center cursor-pointer" onClick={createNewSession}>
            <Code2 className="text-white dark:text-black w-6 h-6" />
          </div>
          <div>
            <h1 className="font-semibold text-sm tracking-tight dark:text-white">DevAssist AI</h1>
            <p className="text-[10px] uppercase tracking-widest text-black/40 dark:text-white/40 font-mono">Multi-Model Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={createNewSession}
            className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-black/60 dark:text-white/60 flex items-center gap-2 text-sm font-medium"
            title="New Chat"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Mới</span>
          </button>
          <button 
            onClick={toggleDarkMode}
            className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors text-black/60 dark:text-white/60"
            title="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => {
              setSidebarTab('history');
              setIsSidebarOpen(!isSidebarOpen);
            }}
            className={cn(
              "p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium",
              isSidebarOpen && sidebarTab === 'history'
                ? "bg-black dark:bg-white text-white dark:text-black" 
                : "hover:bg-black/5 dark:hover:bg-white/5 text-black/60 dark:text-white/60"
            )}
            title="Lịch sử chat"
          >
            <History className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              setSidebarTab('suggestions');
              setIsSidebarOpen(!isSidebarOpen);
            }}
            className={cn(
              "p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium",
              isSidebarOpen && sidebarTab === 'suggestions'
                ? "bg-black dark:bg-white text-white dark:text-black" 
                : "hover:bg-black/5 dark:hover:bg-white/5 text-black/60 dark:text-white/60"
            )}
            title="Gợi ý code"
          >
            <Lightbulb className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              setSidebarTab('user');
              setIsSidebarOpen(!isSidebarOpen);
            }}
            className={cn(
              "p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium",
              isSidebarOpen && sidebarTab === 'user'
                ? "bg-black dark:bg-white text-white dark:text-black" 
                : "hover:bg-black/5 dark:hover:bg-white/5 text-black/60 dark:text-white/60"
            )}
            title="Tài khoản"
          >
            <User className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.aside
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              className="absolute inset-y-0 left-0 w-80 bg-white dark:bg-[#0d0d0d] border-r border-black/5 dark:border-white/5 z-40 shadow-xl flex flex-col"
            >
              <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm dark:text-white">
                  {sidebarTab === 'suggestions' ? (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Gợi ý ngữ cảnh
                    </>
                  ) : sidebarTab === 'history' ? (
                    <>
                      <History className="w-4 h-4 text-indigo-500" />
                      Lịch sử trò chuyện
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-emerald-500" />
                      Tài khoản & Dự án
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {sidebarTab === 'history' && sessions.length > 0 && (
                    <button 
                      onClick={clearAllSessions}
                      className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"
                      title="Xóa tất cả"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg dark:text-white/40">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {sidebarTab === 'user' && (
                  <div className="space-y-6">
                    {/* Sub-tabs for User */}
                    <div className="flex p-1 bg-black/5 dark:bg-white/5 rounded-xl">
                      <button 
                        onClick={() => setUserSubTab('profile')}
                        className={cn(
                          "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
                          userSubTab === 'profile' 
                            ? "bg-white dark:bg-white/10 shadow-sm text-black dark:text-white" 
                            : "text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white"
                        )}
                      >
                        Hồ sơ
                      </button>
                      <button 
                        onClick={() => setUserSubTab('projects')}
                        className={cn(
                          "flex-1 py-2 text-xs font-medium rounded-lg transition-all",
                          userSubTab === 'projects' 
                            ? "bg-white dark:bg-white/10 shadow-sm text-black dark:text-white" 
                            : "text-black/40 dark:text-white/40 hover:text-black dark:hover:text-white"
                        )}
                      >
                        Dự án
                      </button>
                    </div>

                    {userSubTab === 'profile' ? (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {!user ? (
                          <div className="flex flex-col items-center gap-6 py-8">
                            <div className="w-20 h-20 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                              <User className="w-10 h-10 text-black/20 dark:text-white/20" />
                            </div>
                            <div className="text-center space-y-2">
                              <h4 className="font-semibold dark:text-white">Bạn chưa đăng nhập</h4>
                              <p className="text-xs text-black/40 dark:text-white/40">Đăng nhập để đồng bộ lịch sử và dự án của bạn.</p>
                            </div>
                            <button 
                              onClick={() => setIsLoginModalOpen(true)}
                              className="w-full py-3 bg-black dark:bg-white text-white dark:text-black font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg"
                            >
                              Đăng nhập ngay
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-col items-center gap-3 py-4">
                              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                {user.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div className="text-center">
                                <h4 className="font-semibold dark:text-white">{user.name}</h4>
                                <p className="text-xs text-black/40 dark:text-white/40">Senior Developer</p>
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center gap-3 p-3 bg-black/5 dark:bg-white/5 rounded-xl">
                                <Mail className="w-4 h-4 text-black/40 dark:text-white/40" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold">Email</p>
                                  <p className="text-xs truncate dark:text-white/80">{user.email}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 p-3 bg-black/5 dark:bg-white/5 rounded-xl">
                                <Shield className="w-4 h-4 text-black/40 dark:text-white/40" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold">Gói dịch vụ</p>
                                  <p className="text-xs truncate dark:text-white/80">Premium Plan</p>
                                </div>
                              </div>
                            </div>

                            <div className="pt-4 space-y-2">
                              <button className="w-full flex items-center justify-between p-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors group">
                                <div className="flex items-center gap-3">
                                  <Settings className="w-4 h-4 text-black/40 dark:text-white/40 group-hover:text-black dark:group-hover:text-white" />
                                  <span className="text-xs dark:text-white/80">Cài đặt tài khoản</span>
                                </div>
                                <ChevronRight className="w-3 h-3 text-black/20" />
                              </button>
                              <button 
                                onClick={() => setUser(null)}
                                className="w-full flex items-center justify-between p-3 hover:bg-red-500/5 rounded-xl transition-colors group"
                              >
                                <div className="flex items-center gap-3">
                                  <LogOut className="w-4 h-4 text-red-500/60 group-hover:text-red-500" />
                                  <span className="text-xs text-red-500/80 group-hover:text-red-500">Đăng xuất</span>
                                </div>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between px-2">
                          <h4 className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold">Dự án của tôi</h4>
                          <button className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg text-indigo-500">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        
                        <div className="space-y-2">
                          {[
                            { name: 'E-commerce Platform', items: 12, color: 'bg-blue-500' },
                            { name: 'Portfolio Website', items: 5, color: 'bg-emerald-500' },
                            { name: 'AI Chatbot UI', items: 8, color: 'bg-amber-500' },
                            { name: 'Mobile App Backend', items: 15, color: 'bg-purple-500' }
                          ].map((project) => (
                            <button key={project.name} className="w-full flex items-center gap-3 p-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all border border-transparent hover:border-black/5 dark:hover:border-white/5 group text-left">
                              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-sm", project.color)}>
                                <Folder className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h5 className="text-xs font-medium truncate dark:text-white">{project.name}</h5>
                                <p className="text-[10px] text-black/40 dark:text-white/40">{project.items} cuộc hội thoại</p>
                              </div>
                              <ChevronRight className="w-3 h-3 text-black/10 dark:text-white/10 group-hover:text-black/30 dark:group-hover:text-white/30" />
                            </button>
                          ))}
                        </div>

                        <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl mt-6">
                          <div className="flex items-center gap-2 mb-2">
                            <Briefcase className="w-4 h-4 text-indigo-500" />
                            <h5 className="text-xs font-semibold text-indigo-500">Dự án nhóm</h5>
                          </div>
                          <p className="text-[10px] text-indigo-500/60 leading-relaxed">
                            Nâng cấp lên gói Team để cộng tác trên các dự án với đồng nghiệp của bạn.
                          </p>
                          <button className="mt-3 w-full py-2 bg-indigo-500 text-white text-[10px] font-bold rounded-lg hover:bg-indigo-600 transition-colors">
                            NÂNG CẤP NGAY
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {sidebarTab === 'suggestions' ? (
                  (['frontend', 'backend', 'styling', 'optimization'] as const).map(category => (
                    <div key={category} className="space-y-2">
                      <h3 className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold px-2">{category}</h3>
                      <div className="space-y-1">
                        {SUGGESTIONS.filter(s => s.category === category).map(s => (
                          <button
                            key={s.label}
                            onClick={() => {
                              setIsSidebarOpen(false);
                              window.dispatchEvent(new CustomEvent('send-suggestion', { detail: s.prompt }));
                            }}
                            className="w-full text-left p-3 rounded-xl text-xs hover:bg-black/5 dark:hover:bg-white/5 transition-all border border-transparent hover:border-black/10 dark:hover:border-white/10 hover:scale-[1.02] active:scale-[0.98] hover:shadow-sm dark:text-white/70"
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="space-y-1">
                    {sessions.length === 0 ? (
                      <div className="text-center p-8 text-black/30 dark:text-white/30 text-xs">
                        Chưa có lịch sử trò chuyện
                      </div>
                    ) : (
                      sessions.map(s => (
                        <button
                          key={s.id}
                          onClick={() => {
                            setCurrentSessionId(s.id);
                            setIsSidebarOpen(false);
                          }}
                          className={cn(
                            "w-full text-left p-3 rounded-xl text-xs transition-all border flex items-center justify-between group",
                            currentSessionId === s.id
                              ? "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-black dark:text-white"
                              : "border-transparent hover:bg-black/5 dark:hover:bg-white/5 text-black/60 dark:text-white/60"
                          )}
                        >
                          <div className="truncate pr-2 flex-1">{s.title}</div>
                          <button 
                            onClick={(e) => deleteSession(s.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 hover:text-red-500 rounded transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Chat Component */}
        <Chat 
          modelType={modelType} 
          setModelType={setModelType}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          currentSession={sessions.find(s => s.id === currentSessionId) || null}
          onUpdateMessages={(messages) => {
            if (currentSessionId) {
              updateSessionMessages(currentSessionId, messages);
            } else {
              // Create a new session if none exists
              const newSession: ChatSession = {
                id: Date.now().toString(),
                title: 'Cuộc hội thoại mới',
                messages: messages,
                modelType: modelType,
                timestamp: Date.now()
              };
              setSessions(prev => [newSession, ...prev]);
              setCurrentSessionId(newSession.id);
            }
          }}
        />
      </div>
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLogin={setUser}
      />
    </div>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, Github, Chrome, Loader2, ArrowRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: any) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    onLogin({ name: email.split('@')[0], email });
    setIsLoading(false);
    onClose();
  };

  const handleSocialLogin = (provider: string) => {
    setIsLoading(true);
    // In a real app, this would redirect to OAuth provider
    setTimeout(() => {
      onLogin({ name: `${provider} User`, email: `${provider.toLowerCase()}@example.com` });
      setIsLoading(false);
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white dark:bg-[#0d0d0d] rounded-3xl shadow-2xl overflow-hidden border border-black/5 dark:border-white/5"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5 dark:text-white/40" />
            </button>

            <div className="p-8 pt-12">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-indigo-500" />
                </div>
                <h2 className="text-2xl font-bold dark:text-white">
                  {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
                </h2>
                <p className="text-sm text-black/40 dark:text-white/40 mt-2">
                  {mode === 'login' ? 'Đăng nhập để tiếp tục với DevAssist' : 'Bắt đầu hành trình lập trình của bạn ngay hôm nay'}
                </p>
              </div>

              <div className="space-y-3 mb-8">
                <button 
                  onClick={() => handleSocialLogin('Google')}
                  className="w-full flex items-center justify-center gap-3 p-3 border border-black/5 dark:border-white/10 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all font-medium text-sm dark:text-white"
                >
                  <Chrome className="w-5 h-5 text-red-500" />
                  Tiếp tục với Google
                </button>
                <button 
                  onClick={() => handleSocialLogin('GitHub')}
                  className="w-full flex items-center justify-center gap-3 p-3 border border-black/5 dark:border-white/10 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all font-medium text-sm dark:text-white"
                >
                  <Github className="w-5 h-5" />
                  Tiếp tục với GitHub
                </button>
              </div>

              <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-black/5 dark:border-white/5"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-[#0d0d0d] px-4 text-black/30 dark:text-white/30 font-bold tracking-widest">Hoặc sử dụng Email</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold ml-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20 dark:text-white/20" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-black/5 dark:bg-white/5 border border-transparent focus:border-indigo-500/50 rounded-xl py-3 pl-11 pr-4 text-sm outline-none transition-all dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-black/30 dark:text-white/30 font-bold ml-1">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/20 dark:text-white/20" />
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-black/5 dark:bg-white/5 border border-transparent focus:border-indigo-500/50 rounded-xl py-3 pl-11 pr-4 text-sm outline-none transition-all dark:text-white"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-indigo-500/20"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <button 
                  onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-xs text-black/40 dark:text-white/40 hover:text-indigo-500 transition-colors"
                >
                  {mode === 'login' ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Đăng nhập'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

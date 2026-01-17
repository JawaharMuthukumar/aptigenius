
import React, { useState, useEffect } from 'react';
import { User, Difficulty, Question } from './types';
import { Dashboard } from './components/Dashboard';
import { Exam } from './components/Exam';
import { Result } from './components/Result';
import { LogOut, User as UserIcon, BrainCircuit, ArrowRight, ClipboardCheck, Lock, Mail, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isExamActive, setIsExamActive] = useState(false);
  const [lastExamResult, setLastExamResult] = useState<{
    score: number;
    questions: Question[];
    answers: number[];
  } | null>(null);

  // Auth State
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    const savedSession = localStorage.getItem('aptigenius_session');
    if (savedSession) {
      setUser(JSON.parse(savedSession));
    }
  }, []);

  const saveSession = (userData: User, email: string) => {
    setUser(userData);
    localStorage.setItem('aptigenius_session', JSON.stringify(userData));
    localStorage.setItem('aptigenius_session_email', email);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const accounts = JSON.parse(localStorage.getItem('aptigenius_accounts') || '[]');

    if (isLoginMode) {
      const account = accounts.find((acc: any) => acc.email.toLowerCase() === formData.email.toLowerCase() && acc.password === formData.password);
      if (account) {
        saveSession(account.profile, account.email);
      } else {
        setAuthError('Invalid email or password. Please verify your credentials.');
      }
    } else {
      const emailExists = accounts.some((acc: any) => acc.email.toLowerCase() === formData.email.toLowerCase());
      if (emailExists) {
        setAuthError('An account with this email already exists.');
        return;
      }

      const newProfile: User = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        currentLevel: Difficulty.EASY,
        currentStage: 1,
        progress: {
          [Difficulty.EASY]: {},
          [Difficulty.MEDIUM]: {},
          [Difficulty.HARD]: {}
        },
        history: []
      };

      const newAccount = {
        email: formData.email,
        password: formData.password,
        profile: newProfile
      };

      localStorage.setItem('aptigenius_accounts', JSON.stringify([...accounts, newAccount]));
      saveSession(newProfile, formData.email);
    }
  };

  const handleStartExam = (difficulty: Difficulty, stage: number) => {
    if (!user) return;
    const updatedUser = { ...user, currentLevel: difficulty, currentStage: stage };
    setUser(updatedUser);
    setIsExamActive(true);
    setLastExamResult(null);
  };

  const handleExamComplete = (score: number, questions: Question[], answers: number[]) => {
    const sessionEmail = localStorage.getItem('aptigenius_session_email');
    if (!user || !sessionEmail) return;

    const newProgress = { ...user.progress };
    const currentScores = newProgress[user.currentLevel];
    
    if (!currentScores[user.currentStage] || score > currentScores[user.currentStage]) {
      currentScores[user.currentStage] = score;
    }

    const newHistory = [...user.history, ...questions.map(q => q.text)];
    
    const updatedUser = {
      ...user,
      progress: newProgress,
      history: newHistory.slice(-100)
    };

    saveSession(updatedUser, sessionEmail);
    
    const accounts = JSON.parse(localStorage.getItem('aptigenius_accounts') || '[]');
    const updatedAccounts = accounts.map((acc: any) => {
        if (acc.email.toLowerCase() === sessionEmail.toLowerCase()) {
            return { ...acc, profile: updatedUser };
        }
        return acc;
    });
    localStorage.setItem('aptigenius_accounts', JSON.stringify(updatedAccounts));

    setLastExamResult({ score, questions, answers });
    setIsExamActive(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('aptigenius_session');
    localStorage.removeItem('aptigenius_session_email');
    setUser(null);
    setLastExamResult(null);
    setIsExamActive(false);
    setFormData({ firstName: '', lastName: '', email: '', password: '' });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 selection:bg-indigo-100">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-white/20">
          <div className="bg-indigo-600 p-10 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-400/20 rounded-full blur-2xl -ml-12 -mb-12"></div>
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-[2rem] backdrop-blur-xl mb-6 shadow-2xl border border-white/30 transform transition-transform hover:rotate-6">
                <BrainCircuit className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-3xl font-black mb-1 tracking-tighter">AptiGenius</h1>
              <p className="text-indigo-100 font-bold text-xs uppercase tracking-[0.2em] opacity-80">AI Assessment Portal</p>
            </div>
          </div>
          <div className="p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                {isLoginMode ? 'Sign In' : 'Create Account'}
                {isLoginMode ? <ShieldCheck className="w-6 h-6 text-indigo-500" /> : <ClipboardCheck className="w-6 h-6 text-indigo-500" />}
              </h2>
              <p className="text-slate-400 text-sm mt-1 font-medium leading-relaxed">
                {isLoginMode ? 'Access your assessment history and certificates.' : 'Register to begin your professional evaluation journey.'}
              </p>
            </div>

            {authError && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm font-bold animate-in fade-in zoom-in duration-300">
                {authError}
              </div>
            )}
            
            <form onSubmit={handleAuth} className="space-y-4">
              {!isLoginMode && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">First Name</label>
                    <input 
                      required
                      type="text" 
                      value={formData.firstName}
                      onChange={e => setFormData({...formData, firstName: e.target.value})}
                      className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white text-slate-900 font-semibold outline-none transition-all placeholder:text-slate-300" 
                      placeholder="Jane"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Last Name</label>
                    <input 
                      required
                      type="text" 
                      value={formData.lastName}
                      onChange={e => setFormData({...formData, lastName: e.target.value})}
                      className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white text-slate-900 font-semibold outline-none transition-all placeholder:text-slate-300" 
                      placeholder="Doe"
                    />
                  </div>
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Corporate Email</label>
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                    required
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full pl-12 pr-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white text-slate-900 font-semibold outline-none transition-all placeholder:text-slate-300" 
                    placeholder="email@example.com"
                    />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Secure Password</label>
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                    <input 
                    required
                    type={showPassword ? "text" : "password"} 
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 focus:bg-white text-slate-900 font-semibold outline-none transition-all placeholder:text-slate-300" 
                    placeholder="••••••••"
                    />
                    <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98] mt-6 flex items-center justify-center gap-2 group"
              >
                {isLoginMode ? 'Access Portal' : 'Register & Begin'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                <p className="text-sm text-slate-500 font-bold">
                    {isLoginMode ? "First time here?" : "Already have an account?"}
                    <button 
                        onClick={() => {
                            setIsLoginMode(!isLoginMode);
                            setAuthError(null);
                        }}
                        className="ml-2 text-indigo-600 font-black hover:text-indigo-800 transition-colors"
                    >
                        {isLoginMode ? 'Join Now' : 'Sign In'}
                    </button>
                </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-indigo-100">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setIsExamActive(false); setLastExamResult(null); }}>
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-7 h-7" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter">AptiGenius</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-3 px-5 py-2.5 bg-slate-50 rounded-2xl border border-slate-200/50">
              <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-indigo-600 border border-slate-100">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-0.5">Candidate</span>
                <span className="text-sm font-black text-slate-800 leading-none">{user.firstName} {user.lastName}</span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-500 transition-all p-3 bg-slate-50 rounded-2xl hover:bg-rose-50 border border-transparent hover:border-rose-100"
              title="Logout Session"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      <main className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        {isExamActive ? (
          <Exam 
            user={user} 
            onComplete={handleExamComplete} 
            onCancel={() => setIsExamActive(false)} 
          />
        ) : lastExamResult ? (
          <Result 
            user={user} 
            {...lastExamResult} 
            onRestart={() => handleStartExam(user.currentLevel, user.currentStage)}
            onHome={() => setLastExamResult(null)}
          />
        ) : (
          <Dashboard user={user} onStartExam={handleStartExam} />
        )}
      </main>

      <footer className="bg-white border-t border-slate-100 mt-20 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-slate-50 rounded-2xl mb-8 border border-slate-100">
            <BrainCircuit className="w-8 h-8 text-slate-300" />
          </div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Intelligence Platform by Google Gemini 3.0</p>
          <p className="text-slate-500 text-sm font-bold">© 2024 AptiGenius Systems. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;

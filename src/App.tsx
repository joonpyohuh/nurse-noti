import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Plus, ArrowUp, Zap, Clock, Home, Settings, AlertCircle, Menu, User } from 'lucide-react';
import type { Notification, Priority } from './types';
import NotiCard from './components/NotiCard';

const parseDate = (d: any) => new Date(d);

export default function App() {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('nurse-noti-data-v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((n: any) => ({
          ...n,
          timestamp: parseDate(n.timestamp),
        }));
      } catch (e) {
        return [];
      }
    }
    return [
      {
        id: '1',
        content: '302호 김철수 환자 SpO2 88%로 저하. V/S 확인 및 O2 Apply 시급. 내일 MRA 위해 NPO 자정부터.',
        priority: 'emergency',
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
      },
      {
        id: '2',
        content: '405호 이영희 환자 수액 거의 다 들어감, 라인 교체 요망. PRN 진통제 IV bolus로 stat 투여했는지 확인.',
        priority: 'caution',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
      },
      {
        id: '3',
        content: '501호 박지성 환자 내일 오전 MRA 검사 동의서 서명 필요. 보호자 안내 바람.',
        priority: 'general',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      }
    ];
  });

  const [inputText, setInputText] = useState('');
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    localStorage.setItem('nurse-noti-data-v2', JSON.stringify(notifications));
  }, [notifications]);

  const stats = {
    emergency: notifications.filter(n => n.priority === 'emergency').length,
    caution: notifications.filter(n => n.priority === 'caution').length,
    general: notifications.filter(n => n.priority === 'general').length,
    total: notifications.length
  };

  const updateNoti = (id: string, updates: Partial<Notification>) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const deleteNoti = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleAddNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    let priority: Priority = 'general';
    if (inputText.includes('응급') || inputText.includes('저하') || inputText.includes('arrest') || inputText.includes('위험') || inputText.includes('stat')) {
      priority = 'emergency';
    } else if (inputText.includes('주의') || inputText.includes('교체') || inputText.includes('수액') || inputText.includes('확인')) {
      priority = 'caution';
    }

    const newNoti: Notification = {
      id: Date.now().toString(),
      content: inputText,
      priority,
      timestamp: new Date(),
    };

    setNotifications([newNoti, ...notifications].sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).sort((a,b) => {
        const pScore = { emergency: 3, caution: 2, general: 1 };
        return pScore[b.priority] - pScore[a.priority];
    }));
    setInputText('');
    setIsInputOpen(false);
  };

  return (
    // To simulate a mobile phone boundary on desktop, wrap in an outer dark background
    <div className="min-h-screen bg-gray-900 md:py-8 flex justify-center items-center">
      {/* Phone Canvas Container */}
      <div className="w-full h-full md:h-[852px] md:w-[393px] md:rounded-[3rem] bg-[#f5f5f7] relative shadow-2xl overflow-hidden font-sans text-[#1d1d1f] flex flex-col md:border-[8px] md:border-black">
        
        {/* iOS-like Status Bar space (simulated) */}
        <div className="h-12 w-full pt-4 px-6 flex justify-between items-center text-xs font-semibold text-gray-800 absolute top-0 z-50 pointer-events-none">
          <span>9:41</span>
          <div className="flex gap-1.5 items-center">
             <span>5G</span>
             <div className="w-6 h-3 bg-gray-800 rounded-sm relative">
                <div className="absolute top-[1px] bottom-[1px] left-[1px] right-[2px] bg-white rounded-[1px]"></div>
             </div>
          </div>
        </div>

        {/* Header - Glassmorphism */}
        <header className="px-6 pt-16 pb-4 bg-white/70 backdrop-blur-xl sticky top-0 z-30 border-b border-gray-100/30 flex justify-between items-end">
          <div>
            <h2 className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-1">Nurse-Noti</h2>
            <h1 className="text-3xl font-black tracking-tight text-gray-900 mt-1">Today</h1>
          </div>
          <motion.div whileTap={{scale: 0.9}} className="w-10 h-10 bg-gradient-to-tr from-blue-100 to-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg shadow-inner">
            <User className="w-5 h-5" />
          </motion.div>
        </header>

        {/* Scrollable Main Area */}
        <main className="flex-1 overflow-y-auto px-5 py-6 space-y-8 scroll-smooth pb-32">
          
          {/* Smart Dashboard */}
          <section>
            <div className="flex justify-between items-center mb-4 px-1">
              <h3 className="text-[17px] font-bold text-gray-800 flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-500 fill-indigo-500" />
                상태 요약
              </h3>
            </div>
            {/* Tighter grid for mobile */}
            <div className="grid grid-cols-3 gap-2.5">
              <motion.div whileTap={{ scale: 0.96 }} className="bg-white/90 backdrop-blur-md rounded-[1.5rem] p-3 shadow-sm flex flex-col items-center justify-center border border-red-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-red-100 rounded-bl-full -z-10 opacity-50 blur-lg"></div>
                <span className="text-red-500 mb-1"><AlertCircle className="w-5 h-5" /></span>
                <span className="text-2xl font-black text-gray-900">{stats.emergency}</span>
                <span className="text-[11px] font-bold text-red-600/60 mt-0.5">긴급</span>
              </motion.div>
              <motion.div whileTap={{ scale: 0.96 }} className="bg-white/90 backdrop-blur-md rounded-[1.5rem] p-3 shadow-sm flex flex-col items-center justify-center border border-orange-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-orange-100 rounded-bl-full -z-10 opacity-50 blur-lg"></div>
                 <span className="text-orange-500 mb-1"><AlertCircle className="w-5 h-5" /></span>
                <span className="text-2xl font-black text-gray-900">{stats.caution}</span>
                <span className="text-[11px] font-bold text-orange-600/60 mt-0.5">주의</span>
              </motion.div>
              <motion.div whileTap={{ scale: 0.96 }} className="bg-white/90 backdrop-blur-md rounded-[1.5rem] p-3 shadow-sm flex flex-col items-center justify-center border border-blue-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-12 h-12 bg-blue-100 rounded-bl-full -z-10 opacity-50 blur-lg"></div>
                <span className="text-blue-500 mb-1"><AlertCircle className="w-5 h-5" /></span>
                <span className="text-2xl font-black text-gray-900">{stats.general}</span>
                <span className="text-[11px] font-bold text-blue-600/60 mt-0.5">일반</span>
              </motion.div>
            </div>
          </section>

          {/* Priority Feed */}
          <section>
            <div className="flex justify-between items-center mb-5 px-1">
              <h3 className="text-[17px] font-bold text-gray-800 flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-600" />
                우선순위 피드
              </h3>
              <span className="text-xs font-bold text-gray-500 bg-gray-200/50 px-2.5 py-1 rounded-full">{stats.total}개</span>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence>
                {notifications.length === 0 && (
                  <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center text-gray-400 py-10 font-bold border-2 border-dashed border-gray-200 rounded-3xl">
                    새로운 알림이 없습니다.
                  </motion.div>
                )}
                {notifications.map((noti) => (
                  <NotiCard 
                    key={noti.id} 
                    noti={noti} 
                    onUpdate={updateNoti} 
                    onDelete={deleteNoti} 
                  />
                ))}
              </AnimatePresence>
            </div>
          </section>
        </main>

        {/* Input Overlay */}
        <AnimatePresence>
          {isInputOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setIsInputOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Input Drawer - Slides up from FAB */}
        <div className="absolute bottom-0 left-0 right-0 z-50 pointer-events-none flex justify-center">
            <AnimatePresence>
              {isInputOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 100 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 100 }}
                  className="w-full bg-white rounded-t-[2.5rem] p-6 pb-12 shadow-2xl border-t border-gray-100 pointer-events-auto"
                >
                  <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6"></div>
                  <form onSubmit={handleAddNotification} className="flex flex-col gap-4">
                    <div className="flex gap-3">
                      <button 
                        type="button"
                        onClick={() => setIsRecording(!isRecording)}
                        className={`p-4 rounded-[1.5rem] flex-shrink-0 transition-colors ${isRecording ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                       <motion.div animate={isRecording ? { scale: [1, 1.2, 1] } : {}} transition={{ repeat: Infinity, duration: 1.5 }}>
                          <Mic className="w-7 h-7" />
                        </motion.div>
                      </button>
                      <textarea
                        autoFocus
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={isRecording ? "음성 인식 중..." : "환자 알림 입력..."}
                        className="w-full bg-gray-50/80 border-none rounded-[1.5rem] p-4 text-[15px] font-medium resize-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all min-h-[56px]"
                        rows={3}
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={!inputText.trim()}
                      className="w-full bg-indigo-600 text-white p-4 rounded-[1.5rem] text-[16px] font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 disabled:opacity-50 disabled:bg-indigo-300 transition-colors active:scale-[0.98]"
                    >
                      알림 등록 <ArrowUp className="w-5 h-5" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
        </div>

        {/* Floating Action Button (FAB) */}
         <div className="absolute bottom-[90px] left-0 right-0 z-50 flex justify-center pointer-events-none">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsInputOpen(!isInputOpen)}
              className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-xl transition-all duration-300 text-white pointer-events-auto ${isInputOpen ? 'bg-gray-800 rotate-45 opacity-0 pointer-events-none' : 'bg-black rotate-0 opacity-100'}`}
            >
              <Plus className="w-8 h-8" />
            </motion.button>
        </div>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full h-[84px] bg-white/80 backdrop-blur-xl border-t border-gray-200/50 flex justify-around items-center px-4 pb-4 z-30">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'home' ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold">홈</span>
          </button>
          <button 
            onClick={() => setActiveTab('emergency')}
            className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'emergency' ? 'text-red-500' : 'text-gray-400'}`}
          >
            <AlertCircle className="w-6 h-6" />
            <span className="text-[10px] font-bold">긴급</span>
          </button>
          {/* Spacer for FAB */}
          <div className="w-12"></div>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'menu' ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <Menu className="w-6 h-6" />
            <span className="text-[10px] font-bold">메뉴</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'settings' ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-bold">설정</span>
          </button>
        </nav>

      </div>
    </div>
  );
}

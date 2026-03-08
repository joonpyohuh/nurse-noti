import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info, Sparkles, Loader2, ChevronDown, CheckCircle2, ChevronUp, BookOpen, Stethoscope, Briefcase, Trash2 } from 'lucide-react';
import type { Notification, Priority, InterpreterResult } from '../types';
import axios from 'axios';

interface NotiCardProps {
  noti: Notification;
  onUpdate: (id: string, updates: Partial<Notification>) => void;
  onDelete: (id: string) => void;
}

export default function NotiCard({ noti, onUpdate, onDelete }: NotiCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  const getPriorityStyle = (priority: Priority) => {
    switch (priority) {
      case 'emergency': return { bg: 'bg-red-500', text: 'text-red-600', lightBg: 'bg-red-50', icon: <AlertCircle className="w-6 h-6 text-red-500" />, label: '긴급' };
      case 'caution': return { bg: 'bg-orange-500', text: 'text-orange-600', lightBg: 'bg-orange-50', icon: <AlertTriangle className="w-6 h-6 text-orange-500" />, label: '주의' };
      case 'general': return { bg: 'bg-blue-500', text: 'text-blue-600', lightBg: 'bg-blue-50', icon: <Info className="w-6 h-6 text-blue-500" />, label: '일반' };
    }
  };

  const style = getPriorityStyle(noti.priority);

  const handleInterpret = async (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent accordion toggle
    if (noti.isSummarizing || noti.interpreter) return;
    
    setIsExpanded(true); // open accordion if not already
    onUpdate(noti.id, { isSummarizing: true });

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
      if (!apiKey) throw new Error('API Key missing');

      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          response_format: { type: "json_object" },
          messages: [
            { 
              role: 'system', 
              content: `너는 대학병원의 베테랑 간호사야. 의학 약어를 풀이하고 직군별(의사/간호사/원무과) 행동 지침을 명확히 제시해줘.
반드시 JSON 형식으로 출력해.
형식:
{
  "abbreviations": [{"term": "의학약어", "meaning": "해설"}...],
  "roles": {
    "admin": "원무과용 행동 지침 (15단어 내)",
    "doctor": "의사용 의학적 조치 요약 (15단어 내)",
    "nurse": "간호사용 즉각적 조치 요약 (15단어 내)"
  }
}
약어가 없으면 빈 배열로 둬.` 
            },
            { role: 'user', content: noti.content }
          ],
          max_tokens: 400,
          temperature: 0.2
        },
        { headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' } }
      );
      
      const result: InterpreterResult = JSON.parse(response.data.choices[0].message.content.trim());
      onUpdate(noti.id, { interpreter: result, isSummarizing: false });
    } catch (err: any) {
      console.error("[Nurse-Noti] OpenAI API 호출 에러 상세 로그:", err.response?.data || err.message || err);
      onUpdate(noti.id, { 
        isSummarizing: false,
        interpreter: undefined 
      });
      alert(err.message === 'API Key missing' ? 'API 설정을 확인해주세요.' : 'AI 분석에 실패했습니다. 콘솔 창의 에러 로그를 확인해주세요.');
    }
  };

  // 햅틱/마이크로 피드백을 위한 삭제 함수
  const handleDelete = () => {
    setIsDeleting(true);
    // Vibrate device if supported
    if (navigator.vibrate) navigator.vibrate(50);
    setTimeout(() => {
      onDelete(noti.id);
    }, 400);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={isDeleting ? { x: -100, opacity: 0 } : { opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -20 }}
      layout
      transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
      // Glassmorphism effect on cards
      className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-5 shadow-[0_8px_40px_rgba(0,0,0,0.06)] border border-white/60 relative overflow-hidden group"
    >
      {/* Top Section */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl ${style.lightBg}`}>
            {style.icon}
          </div>
          <div>
            <div className={`text-sm font-bold ${style.text}`}>{style.label}</div>
            <div className="text-xs text-gray-400 font-semibold">{formatTime(noti.timestamp)}</div>
          </div>
        </div>
        <button 
          onClick={handleDelete}
          className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors active:scale-90"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
      
      {/* Content Section */}
      <p className="text-[17px] leading-relaxed text-gray-800 font-medium mb-5 tracking-tight w-[95%]">
        {noti.content}
      </p>

      {/* Action / Interpreter Collapse Button */}
      {!noti.interpreter && !noti.isSummarizing ? (
        <button 
          onClick={handleInterpret}
          className="w-full h-14 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl text-[15px] font-bold text-blue-600 flex items-center justify-center gap-2 hover:opacity-80 active:scale-[0.98] transition-all"
        >
          <Sparkles className="w-5 h-5" />
          <span>AI 통역 및 행동 지침 보기</span>
        </button>
      ) : noti.isSummarizing ? (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, transition: { type: 'spring', bounce: 0.5 } }}
          className="w-full h-14 bg-gray-50/80 border border-gray-100 rounded-2xl flex items-center justify-center gap-3 text-indigo-500 font-bold text-[15px]"
        >
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="animate-pulse">베테랑 간호사 AI가 분석 중...</span>
        </motion.div>
      ) : (
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between px-2 py-3 text-[15px] font-bold text-gray-700 active:opacity-70 transition-opacity"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <span>Smart Interpreter</span>
          </div>
          <div className="bg-gray-100 p-1.5 rounded-full">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>
      )}

      {/* Accordion Content */}
      <AnimatePresence>
        {isExpanded && noti.interpreter && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { type: 'spring', bounce: 0.3, duration: 0.6 } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
            className="overflow-hidden"
          >
            <div className="pt-4 pb-2 space-y-4 border-t border-gray-100 mt-2">
              
              {/* Abbreviations */}
              {noti.interpreter.abbreviations.length > 0 && (
                <div className="bg-indigo-50/50 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-indigo-600 mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                    <BookOpen className="w-3.5 h-3.5" />
                    약어 사전
                  </h4>
                  <ul className="space-y-2.5">
                    {noti.interpreter.abbreviations.map((abbr, i) => (
                      <li key={i} className="flex flex-col gap-0.5">
                        <span className="text-[14px] font-bold text-gray-800">{abbr.term}</span>
                        <span className="text-[13px] font-medium text-gray-500">{abbr.meaning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Roles Analysis */}
              <div className="flex flex-col gap-3">
                <div className="bg-blue-50/50 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-blue-600 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider">
                    <Stethoscope className="w-3.5 h-3.5" />
                    의사용 (처방)
                  </h4>
                  <p className="text-[14px] font-medium text-gray-700 leading-snug">{noti.interpreter.roles.doctor}</p>
                </div>
                
                <div className="bg-green-50/50 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-green-600 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    간호사용 (조치)
                  </h4>
                  <p className="text-[14px] font-medium text-gray-700 leading-snug">{noti.interpreter.roles.nurse}</p>
                </div>

                <div className="bg-orange-50/50 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-orange-600 mb-1.5 flex items-center gap-1.5 uppercase tracking-wider">
                    <Briefcase className="w-3.5 h-3.5" />
                    원무과용 (행정)
                  </h4>
                  <p className="text-[14px] font-medium text-gray-700 leading-snug">{noti.interpreter.roles.admin}</p>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

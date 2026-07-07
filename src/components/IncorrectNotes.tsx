import React, { useState, useEffect } from 'react';
import { Student, IncorrectNote } from '../types';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { ArrowLeft, RefreshCw, CheckCircle, HelpCircle, Star, Sparkles, ChevronRight, AlertCircle, Bookmark } from 'lucide-react';
import TTSButton from './TTSButton';
import { motion, AnimatePresence } from 'motion/react';

interface IncorrectNotesProps {
  student: Student;
  onBack: () => void;
}

export default function IncorrectNotes({ student, onBack }: IncorrectNotesProps) {
  const [notes, setNotes] = useState<IncorrectNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'lesson3' | 'lesson6'>('all');
  const [viewTab, setViewTab] = useState<'active' | 'resolved'>('active');

  // 오답 카드 재도전 상태
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'incorrect_notes'),
        where('studentId', '==', student.id)
      );
      const querySnapshot = await getDocs(q);
      const data: IncorrectNote[] = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as IncorrectNote);
      });
      
      // 최신 등록 순 정렬
      data.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setNotes(data);
    } catch (err) {
      console.error("오답노트 불러오기 실패: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [student.id]);

  const filteredNotes = notes.filter(note => {
    const matchesLesson = filter === 'all' || note.lessonId === filter;
    const matchesStatus = viewTab === 'active' ? !note.resolved : note.resolved;
    return matchesLesson && matchesStatus;
  });

  const handleStartRetry = (note: IncorrectNote) => {
    setActiveQuizId(note.id);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setIsCorrect(false);
  };

  const handleCancelRetry = () => {
    setActiveQuizId(null);
    setSelectedOption(null);
    setQuizSubmitted(false);
  };

  const handleRetrySubmit = async (note: IncorrectNote) => {
    if (!selectedOption) return;

    const isCorrectAnswer = selectedOption === note.correctAnswer;
    setIsCorrect(isCorrectAnswer);
    setQuizSubmitted(true);

    if (isCorrectAnswer) {
      try {
        const noteRef = doc(db, 'incorrect_notes', note.id);
        await updateDoc(noteRef, {
          resolved: true,
          resolvedAt: new Date()
        });
        
        // 메모리 내 상태 업데이트
        setNotes(prev => prev.map(item => 
          item.id === note.id ? { ...item, resolved: true, resolvedAt: new Date() } : item
        ));
      } catch (err) {
        console.error("오답 상태 변경 실패: ", err);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6" id="incorrect-notes-container">
      {/* 상단 바 */}
      <div className="flex items-center justify-between mb-5">
        <button
          id="notes-back-btn"
          onClick={onBack}
          className="flex items-center text-slate-500 hover:text-blue-600 font-bold text-xs transition cursor-pointer"
        >
          <ArrowLeft className="mr-1.5" size={16} />
          <span>메인으로</span>
        </button>
        <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded text-blue-700 font-bold text-[11px]">
          <Bookmark size={12} />
          <span>{student.name} 학생 오답 노트 관제판</span>
        </div>
      </div>

      {/* 헤더 안내 */}
      <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-sm mb-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-display font-black mb-1 flex items-center gap-1.5 uppercase tracking-wide">
            <span>✏️ 오답 정복 노트 (Weakness Optimizer)</span>
          </h2>
          <p className="text-slate-400 text-xs font-semibold">
            틀렸던 문제들을 완벽히 정복하여 나의 약점을 훌륭한 핵심 강점으로 개편해 보세요!
          </p>
        </div>
        <button
          id="notes-refresh-btn"
          onClick={fetchNotes}
          className="p-2 bg-slate-800 hover:bg-slate-700 rounded transition flex items-center gap-1.5 text-xs font-bold shrink-0 self-stretch md:self-auto justify-center border border-slate-700 cursor-pointer active:scale-95"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>새로고침</span>
        </button>
      </div>

      {/* 해결 여부 탭 & 단원 필터 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5" id="notes-tab-and-filters">
        {/* 해결 상태 필터 */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            id="tab-active-notes"
            onClick={() => setViewTab('active')}
            className={`flex-1 sm:flex-none py-1.5 px-4 rounded text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              viewTab === 'active'
                ? 'bg-white text-slate-900 border border-slate-200/50 shadow-sm'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            <span>복습 필요 ({notes.filter(n => !n.resolved).length})</span>
          </button>
          <button
            id="tab-resolved-notes"
            onClick={() => setViewTab('resolved')}
            className={`flex-1 sm:flex-none py-1.5 px-4 rounded text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              viewTab === 'resolved'
                ? 'bg-white text-slate-900 border border-slate-200/50 shadow-sm'
                : 'text-slate-500 hover:text-blue-600'
            }`}
          >
            <CheckCircle size={14} className="text-emerald-500" />
            <span>정복 완료 ({notes.filter(n => n.resolved).length})</span>
          </button>
        </div>

        {/* 단원별 필터 */}
        <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
          {(['all', 'lesson3', 'lesson6'] as const).map(lId => (
            <button
              id={`filter-btn-${lId}`}
              key={lId}
              onClick={() => setFilter(lId)}
              className={`py-1 px-2.5 rounded text-xs font-bold border transition shrink-0 cursor-pointer ${
                filter === lId
                  ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {lId === 'all' ? '전체 단원' : lId === 'lesson3' ? 'Lesson 3' : 'Lesson 6'}
            </button>
          ))}
        </div>
      </div>

      {/* 로딩 인디케이터 */}
      {loading ? (
        <div className="py-16 text-center flex flex-col items-center justify-center gap-2">
          <RefreshCw size={28} className="text-blue-600 animate-spin" />
          <p className="text-slate-400 font-bold text-xs">오답노트 정보를 연동하고 있습니다...</p>
        </div>
      ) : filteredNotes.length === 0 ? (
        /* 오답 카드 비어있을 때 */
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm" id="empty-notes-view">
          <div className="text-4xl mb-3">✨</div>
          <h3 className="text-sm font-display font-extrabold text-slate-800 mb-1">
            {viewTab === 'active' ? '현재 복습해야 할 오답 카드가 전혀 없습니다.' : '정복 완료된 오답이 없습니다.'}
          </h3>
          <p className="text-slate-400 text-[11px] max-w-sm mx-auto leading-relaxed font-semibold">
            {viewTab === 'active' 
              ? '단원 평가를 치른 뒤 오답이 있으면 여기에 기록됩니다. 오답 복습을 통해 완벽한 정답 마스터에 도전해 보세요!' 
              : '복습이 필요한 문제 탭에서 "다시 풀어보기"에 성공하면 여기 정복 목록에 추가 보상 XP와 함께 안전하게 기록됩니다.'}
          </p>
        </div>
      ) : (
        /* 오답노트 리스트 */
        <div className="space-y-4" id="notes-cards-list">
          {filteredNotes.map((note) => {
            const isRetrying = activeQuizId === note.id;

            return (
              <div
                id={`note-card-${note.id}`}
                key={note.id}
                className={`bg-white rounded-xl p-5 shadow-sm border transition-all ${
                  isRetrying 
                    ? 'border-blue-500 ring-2 ring-blue-500/10 shadow-lg scale-[1.01]' 
                    : note.resolved 
                      ? 'border-emerald-200 bg-emerald-50/10' 
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* 카드 상단 헤더 배지 */}
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[9px] font-mono font-bold uppercase border border-slate-200">
                      {note.lessonId === 'lesson3' ? 'Lesson 3' : 'Lesson 6'}
                    </span>
                    <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[9px] font-bold">
                      {note.count}회 오답기록
                    </span>
                  </div>
                  {note.resolved && (
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-bold flex items-center gap-0.5 font-mono uppercase">
                      Resolved ✨
                    </span>
                  )}
                </div>

                {/* 본 지문 */}
                <div className="mb-3.5">
                  <h4 className="text-sm md:text-base font-display font-bold text-slate-800 flex items-start gap-1.5 leading-snug">
                    <HelpCircle className="text-blue-500 shrink-0 mt-0.5" size={16} />
                    <span>{note.question}</span>
                  </h4>
                  {/* 영어 읽기 TTS 제공 (옵션) */}
                  {/^[A-Za-z\s?,.']+$/.test(note.correctAnswer) && (
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-700 font-bold bg-blue-50 p-1.5 rounded border border-blue-100 max-w-max">
                      <span>단원 정답 발음 듣기:</span>
                      <TTSButton text={note.correctAnswer} size={12} />
                    </div>
                  )}
                </div>

                {/* 이전에 제출했던 답안과 실제 정답 확인 */}
                {!isRetrying && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg mb-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="text-rose-700 font-semibold flex items-center gap-1.5">
                      <span className="w-4.5 h-4.5 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center font-bold text-[9px]">✕</span>
                      <span>나의 제출: {note.selectedAnswer || '(기록없음)'}</span>
                    </div>
                    <div className="text-emerald-700 font-semibold flex items-center gap-1.5">
                      <span className="w-4.5 h-4.5 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-[9px]">✓</span>
                      <span>단원 정답: {note.correctAnswer}</span>
                    </div>
                  </div>
                )}

                {/* 다시 풀기 활성화 상태 */}
                {isRetrying && (
                  <div className="p-3.5 bg-blue-50/20 border border-blue-200 rounded-lg mb-3.5 space-y-3.5">
                    <p className="text-xs font-bold text-blue-600 flex items-center gap-1">
                      <Sparkles size={12} />
                      <span>오답 집중 극복 도전! 💪</span>
                    </p>
                    
                    {/* 옵션 목록 */}
                    <div className="space-y-2">
                      {note.options && note.options.length > 0 ? (
                        note.options.map((option, idx) => {
                          const isSel = selectedOption === option;
                          const isCorrectOpt = option === note.correctAnswer;
                          
                          let optStyle = "border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-400";
                          if (quizSubmitted) {
                            if (isCorrectOpt) {
                              optStyle = "bg-emerald-50 border-emerald-500 text-emerald-800";
                            } else if (isSel) {
                              optStyle = "bg-rose-50 border-rose-400 text-rose-800";
                            } else {
                              optStyle = "opacity-50 pointer-events-none";
                            }
                          } else if (isSel) {
                            optStyle = "border-blue-500 bg-blue-50 text-blue-950 font-bold";
                          }

                          return (
                            <button
                              id={`retry-option-${idx}`}
                              key={idx}
                              disabled={quizSubmitted}
                              onClick={() => setSelectedOption(option)}
                              className={`w-full text-left p-2.5 rounded border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${optStyle}`}
                            >
                              <span>{option}</span>
                              {quizSubmitted && isCorrectOpt && <CheckCircle size={14} className="text-emerald-600" />}
                            </button>
                          );
                        })
                      ) : (
                        /* 옵션이 없는 경우 (직접 입력 혹은 간이 선택형 등) */
                        <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] rounded flex items-center gap-1.5 font-semibold">
                          <AlertCircle size={12} />
                          <span>주관식 및 어순 문장입니다. 정답 "<strong>{note.correctAnswer}</strong>" 을 완전히 암기하고 극복 마스터를 완료하세요.</span>
                        </div>
                      )}
                    </div>

                    {/* 정답 판정 이후 메시지 */}
                    {quizSubmitted && (
                      <div className="p-2 bg-white rounded border border-slate-200 text-center text-[11px] font-bold">
                        {isCorrect ? (
                          <div className="text-emerald-700 flex items-center justify-center gap-1">
                            <Sparkles size={14} />
                            <span>대단합니다! 오답 정복에 성공했습니다! 🎉</span>
                          </div>
                        ) : (
                          <div className="text-rose-700">틀렸습니다. 교재 내용을 다시 한 번 꼼꼼히 확인해 보세요.</div>
                        )}
                      </div>
                    )}

                    {/* 제출 & 취소 컨트롤러 */}
                    <div className="flex justify-end gap-1.5">
                      {!quizSubmitted ? (
                        <>
                          <button
                            id="retry-cancel-btn"
                            onClick={handleCancelRetry}
                            className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded text-xs font-bold cursor-pointer"
                          >
                            취소
                          </button>
                          <button
                            id="retry-submit-btn"
                            onClick={() => handleRetrySubmit(note)}
                            disabled={!selectedOption && !!note.options?.length}
                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold disabled:opacity-40 cursor-pointer"
                          >
                            정답 확인
                          </button>
                        </>
                      ) : (
                        <button
                          id="retry-finish-confirm"
                          onClick={handleCancelRetry}
                          className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold cursor-pointer"
                        >
                          완료
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 하단 툴바 단추 */}
                {!isRetrying && !note.resolved && (
                  <div className="flex justify-end border-t border-slate-100 pt-3.5">
                    <button
                      id={`retry-trigger-${note.id}`}
                      onClick={() => handleStartRetry(note)}
                      className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold rounded text-xs flex items-center gap-1 cursor-pointer active:scale-95 transition"
                    >
                      <span>다시 풀어보기</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

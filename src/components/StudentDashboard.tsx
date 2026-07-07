import React, { useState, useEffect } from 'react';
import { Student, LessonData, QuizAttempt, IncorrectNote, TeacherFeedback } from '../types';
import { lessonsData } from '../data';
import { db } from '../firebase';
import { collection, query, where, getDocs, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import ProgressCharts from './ProgressCharts';
import { 
  Award, 
  BookOpen, 
  ClipboardCheck, 
  LogOut, 
  MapPin, 
  HelpCircle, 
  AlertTriangle, 
  Bookmark, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle,
  MessageSquare,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudentDashboardProps {
  student: Student;
  onLogout: () => void;
  onStartStudy: (lesson: LessonData) => void;
  onStartQuiz: (lesson: LessonData) => void;
  onViewNotes: () => void;
}

export default function StudentDashboard({ 
  student, 
  onLogout, 
  onStartStudy, 
  onStartQuiz, 
  onViewNotes 
}: StudentDashboardProps) {

  const [expandedLessonId, setExpandedLessonId] = useState<string | null>('lesson3');
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [notes, setNotes] = useState<IncorrectNote[]>([]);
  const [feedbackList, setFeedbackList] = useState<TeacherFeedback[]>([]);
  const [loading, setLoading] = useState(true);

  // Firestore 실시간 모니터링: 퀴즈 기록, 오답노트, 교사 피드백 코멘트
  useEffect(() => {
    setLoading(true);

    // 1. 퀴즈 도전 이력
    const attemptsQuery = query(
      collection(db, 'quiz_attempts'),
      where('studentId', '==', student.id)
    );
    const unsubscribeAttempts = onSnapshot(attemptsQuery, (snapshot) => {
      const data: QuizAttempt[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as QuizAttempt);
      });
      setAttempts(data);
    }, (err) => console.error("Attempts sync error: ", err));

    // 2. 오답 노트
    const notesQuery = query(
      collection(db, 'incorrect_notes'),
      where('studentId', '==', student.id)
    );
    const unsubscribeNotes = onSnapshot(notesQuery, (snapshot) => {
      const data: IncorrectNote[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as IncorrectNote);
      });
      setNotes(data);
    }, (err) => console.error("Notes sync error: ", err));

    // 3. 교사 피드백 코멘트
    const feedbackQuery = query(
      collection(db, 'teacher_feedback'),
      where('studentId', '==', student.id)
    );
    const unsubscribeFeedback = onSnapshot(feedbackQuery, (snapshot) => {
      const data: TeacherFeedback[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as TeacherFeedback);
      });
      // 최신 피드백 순 정렬
      data.sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds);
      setFeedbackList(data);
      setLoading(false);
    }, (err) => {
      console.error("Feedback sync error: ", err);
      setLoading(false);
    });

    return () => {
      unsubscribeAttempts();
      unsubscribeNotes();
      unsubscribeFeedback();
    };
  }, [student.id]);

  const toggleLessonExpand = (lessonId: string) => {
    setExpandedLessonId(prev => prev === lessonId ? null : lessonId);
  };

  const activeNotesCount = notes.filter(n => !n.resolved).length;

  const handleDismissFeedback = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'teacher_feedback', id));
    } catch (err) {
      console.error("피드백 코멘트 삭제 에러: ", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6" id="student-dashboard-root">
      
      {/* 1. 상단 학생 프로필 웰컴 배너 (High Density Modern Flat Card) */}
      <div className="bg-white rounded-xl p-5 md:p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4" id="student-welcome-banner">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner shrink-0">
            <Award size={32} className="animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <h2 className="text-xl font-display font-black text-slate-800">{student.name} 학생</h2>
              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-extrabold rounded">영어 꿈나무 🌟</span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5 font-medium">오늘도 재미있는 초등 영어 공부를 함께 시작해볼까요?</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5 justify-around md:justify-end">
          <div className="text-center md:text-right">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">나의 누적 학습 XP</p>
            <h3 className="text-xl font-mono font-black text-blue-600 mt-0.5">{student.totalPoints || 0} XP</h3>
          </div>
          <button
            id="student-logout-btn"
            onClick={onLogout}
            className="p-2.5 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border border-slate-200 hover:border-rose-200 rounded-lg transition flex items-center gap-1.5 font-bold text-xs cursor-pointer shadow-sm"
            title="로그아웃"
          >
            <LogOut size={14} />
            <span>종료</span>
          </button>
        </div>
      </div>

      {/* 2. 교사 전송 피드백 알림 영역 (Modern Elegant Highlight Card) */}
      {feedbackList.length > 0 && (
        <div className="space-y-3" id="teacher-feedback-alert">
          {feedbackList.map((feedback) => (
            <motion.div
              id={`feedback-item-${feedback.id}`}
              key={feedback.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-900 text-white rounded-xl p-4.5 border border-slate-800 shadow-md relative overflow-hidden"
            >
              {/* 장식용 아이콘 */}
              <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5">
                <MessageSquare size={120} />
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg mt-0.5 border border-blue-500/15 shrink-0">
                  <MessageSquare size={18} />
                </div>
                <div className="flex-1">
                  <h4 className="font-display font-bold text-xs flex items-center gap-1.5 text-blue-400 tracking-wide uppercase">
                    <span>👨‍🏫 담임 선생님의 맞춤 피드백</span>
                    <Sparkles size={12} className="text-amber-300 animate-pulse" />
                  </h4>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed font-semibold">
                    "{feedback.feedbackText}"
                  </p>
                  <p className="text-[9px] text-slate-500 font-mono mt-2 font-bold">
                    DATE: {feedback.createdAt?.seconds 
                      ? new Date(feedback.createdAt.seconds * 1000).toLocaleString('ko-KR')
                      : new Date(feedback.createdAt).toLocaleString('ko-KR')}
                  </p>
                </div>
                <button
                  id={`dismiss-feedback-${feedback.id}`}
                  onClick={() => handleDismissFeedback(feedback.id)}
                  className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded transition cursor-pointer self-start shrink-0 active:scale-95 border border-blue-500/30"
                >
                  확인 완료
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 3. 단원 선택 리스트 (High Density Grid Layout) */}
      <div className="space-y-3" id="lessons-cards-list">
        <h3 className="font-display font-black text-slate-900 text-sm flex items-center gap-2 uppercase tracking-wider">
          <BookOpen className="text-blue-600" size={16} />
          <span>단원 선택 및 공부 / 평가 개시</span>
        </h3>

        <div className="grid grid-cols-1 gap-3">
          {lessonsData.map((lesson) => {
            const isExpanded = expandedLessonId === lesson.id;
            
            // 이 단원의 시도 이력 필터링
            const lessonAttempts = attempts.filter(att => att.lessonId === lesson.id);
            const highAttempt = lessonAttempts.length > 0 
              ? Math.max(...lessonAttempts.map(a => a.score)) 
              : 0;
            const attemptCount = lessonAttempts.length;

            return (
              <div
                id={`lesson-card-${lesson.id}`}
                key={lesson.id}
                className={`bg-white rounded-xl p-4 border transition-all duration-200 ${
                  isExpanded ? 'border-blue-500 ring-1 ring-blue-500/10 shadow-sm' : 'border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                {/* 단원 카드 상단 바 */}
                <div 
                  id={`lesson-card-header-${lesson.id}`}
                  onClick={() => toggleLessonExpand(lesson.id)}
                  className="flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 font-mono font-black text-xs flex items-center justify-center border border-slate-200 shadow-inner shrink-0">
                      {lesson.title.replace('Lesson ', 'L')}
                    </span>
                    <div>
                      <h4 className="font-display font-bold text-slate-800 text-sm md:text-base">{lesson.title}: {lesson.englishTitle}</h4>
                      <p className="text-slate-400 text-[11px] font-bold mt-0.5">단어 {lesson.words.length} · 어구 {lesson.phrases.length} · 문장 {lesson.sentences.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* 평가 기록 요약 */}
                    {attemptCount > 0 ? (
                      <div className="text-right hidden sm:block shrink-0">
                        <span className="text-[9px] text-slate-400 font-bold font-mono block uppercase">High Score</span>
                        <span className="text-xs font-bold text-emerald-600 font-mono">{highAttempt * 10}점 <span className="text-slate-400 text-[9px]">({highAttempt}Q)</span></span>
                      </div>
                    ) : (
                      <span className="text-[9px] text-slate-400 bg-slate-50 border border-slate-150 px-2 py-0.5 rounded font-bold hidden sm:inline-block uppercase font-mono">No Attempts</span>
                    )}

                    <div className="p-1.5 bg-slate-50 text-slate-400 border border-slate-200 rounded-lg">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>
                </div>

                {/* 단원 카드 확장 영역 */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
                        
                        {/* 단원 학습 가이드 오버뷰 */}
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed text-slate-600 font-medium">
                          <div>
                            <p className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                              <span>🗣️ 주요 어구와 대화 형식</span>
                            </p>
                            <ul className="list-disc pl-4 space-y-0.5 font-medium text-slate-600">
                              {lesson.sentences.slice(0, 2).map((s, idx) => (
                                <li key={idx} className="truncate">"{s.sentence}" ({s.meaning})</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 mb-1">🎯 단원 평가 시도 횟수</p>
                            <p className="text-slate-500 text-[11px]">현재까지 총 <strong className="text-blue-600 font-bold">{attemptCount}회</strong> 도전했습니다. 정답률 80% 이상 합격을 향해 달려봅시다!</p>
                          </div>
                        </div>

                        {/* 모드 선택 액션 패널 */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            id={`start-study-btn-${lesson.id}`}
                            onClick={() => onStartStudy(lesson)}
                            className="p-3 rounded-lg bg-blue-50/50 border border-blue-200 hover:border-blue-400 text-blue-700 font-bold transition flex flex-col items-center justify-center gap-1 group cursor-pointer active:scale-98"
                          >
                            <span className="p-1.5 bg-white border border-blue-100 rounded-md shadow-sm text-base group-hover:scale-105 transition-transform">📖</span>
                            <span className="text-xs font-display uppercase tracking-wider font-bold">공부 모드</span>
                            <span className="text-[9px] text-blue-500 font-semibold">단어/어구/문장 학습</span>
                          </button>

                          <button
                            id={`start-quiz-btn-${lesson.id}`}
                            onClick={() => onStartQuiz(lesson)}
                            className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200 hover:border-emerald-400 text-emerald-700 font-bold transition flex flex-col items-center justify-center gap-1 group cursor-pointer active:scale-98"
                          >
                            <span className="p-1.5 bg-white border border-emerald-100 rounded-md shadow-sm text-base group-hover:scale-105 transition-transform">🎯</span>
                            <span className="text-xs font-display uppercase tracking-wider font-bold">평가 모드</span>
                            <span className="text-[9px] text-emerald-500 font-semibold">단원 퀴즈 10문항</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. 오답노트 퀵 접근 패널 (High Density Alert-Style Card) */}
      <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4" id="quick-notes-panel">
        <div className="flex items-center gap-3 text-center sm:text-left flex-col sm:flex-row">
          <div className="p-2.5 bg-rose-100 border border-rose-200 text-rose-600 rounded-lg shadow-sm shrink-0">
            <ClipboardCheck size={20} />
          </div>
          <div>
            <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider">미해결 오답 노트 상태</h4>
            <p className="text-rose-700 text-xs font-semibold mt-0.5">현재 미해결 퀴즈 오답 카드가 <strong className="text-rose-600 font-bold text-sm font-mono">{activeNotesCount}개</strong> 있습니다. 다시 풀어 오답 제로에 도전해보세요!</p>
          </div>
        </div>

        <button
          id="quick-notes-btn"
          onClick={onViewNotes}
          className="w-full sm:w-auto px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer text-xs shrink-0"
        >
          <span>오답 노트 공부하기</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* 5. 나의 실시간 종합 학습 성취 현황 (ProgressCharts) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" id="comprehensive-charts-panel">
        <h3 className="font-display font-black text-slate-900 text-sm mb-4 flex items-center gap-2 uppercase tracking-wider">
          <span className="w-6 h-6 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-xs">📊</span>
          <span>나의 실시간 종합 학습 성취 현황</span>
        </h3>
        {loading ? (
          <div className="py-12 text-center text-slate-400 font-bold text-xs flex items-center justify-center gap-2">
            <RefreshCw className="animate-spin text-blue-500" size={14} />
            <span>분석 그래프 실시간 동기화 중...</span>
          </div>
        ) : (
          <ProgressCharts attempts={attempts} notes={notes} />
        )}
      </div>
    </div>
  );
}


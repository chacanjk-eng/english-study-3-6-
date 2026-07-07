import React, { useState, useEffect } from 'react';
import { Student, QuizAttempt, IncorrectNote, TeacherFeedback } from '../types';
import { db } from '../firebase';
import { collection, query, getDocs, onSnapshot, addDoc, doc, updateDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  Users, 
  Award, 
  AlertCircle, 
  MessageSquare, 
  TrendingUp, 
  Send, 
  Search, 
  BookOpen, 
  FileText, 
  CheckCircle,
  HelpCircle,
  XCircle,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TeacherDashboardProps {
  onLogout: () => void;
}

export default function TeacherDashboard({ onLogout }: TeacherDashboardProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [notes, setNotes] = useState<IncorrectNote[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // Firestore 실시간 모니터링: 학생 목록, 퀴즈 시도 목록, 전체 오답 리스트
  useEffect(() => {
    setLoading(true);

    // 1. 학생 목록 실시간 구독
    const unsubscribeStudents = onSnapshot(collection(db, 'students'), (snapshot) => {
      const data: Student[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as Student);
      });
      data.sort((a, b) => b.totalPoints - a.totalPoints); // 점수 높은 순 정렬
      setStudents(data);
      if (data.length > 0 && !selectedStudentId) {
        // 첫 번째 학생 자동 선택
        setSelectedStudentId(data[0].id);
      }
    }, (err) => console.error("Students sync error: ", err));

    // 2. 퀴즈 도전 이력 실시간 구독
    const unsubscribeAttempts = onSnapshot(collection(db, 'quiz_attempts'), (snapshot) => {
      const data: QuizAttempt[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as QuizAttempt);
      });
      setAttempts(data);
    }, (err) => console.error("Attempts sync error: ", err));

    // 3. 오답노트 전체 실시간 구독
    const unsubscribeNotes = onSnapshot(collection(db, 'incorrect_notes'), (snapshot) => {
      const data: IncorrectNote[] = [];
      snapshot.forEach(doc => {
        data.push({ id: doc.id, ...doc.data() } as IncorrectNote);
      });
      setNotes(data);
      setLoading(false);
    }, (err) => {
      console.error("Notes sync error: ", err);
      setLoading(false);
    });

    return () => {
      unsubscribeStudents();
      unsubscribeAttempts();
      unsubscribeNotes();
    };
  }, []);

  // 👨‍🏫 교사용 실시간 피드백 전송 핸들러
  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !feedbackText.trim()) return;

    setIsSendingFeedback(true);
    setFeedbackSuccess(false);

    try {
      const feedbackData = {
        studentId: selectedStudentId,
        feedbackText: feedbackText.trim(),
        createdAt: new Date()
      };
      await addDoc(collection(db, 'teacher_feedback'), feedbackData);
      setFeedbackText('');
      setFeedbackSuccess(true);
      setTimeout(() => setFeedbackSuccess(false), 3000);
    } catch (err) {
      console.error("피드백 전송 중 에러: ", err);
      alert("피드백 코멘트 전송에 실패했습니다.");
    } finally {
      setIsSendingFeedback(false);
    }
  };

  // 1. 통계 데이터 계산
  const classStats = React.useMemo(() => {
    const totalStudentsCount = students.length;
    
    // 전체 평균 퀴즈 정답률
    const totalAttemptsCount = attempts.length;
    let avgAccuracy = 0;
    if (totalAttemptsCount > 0) {
      const totalScorePercent = attempts.reduce((acc, cur) => acc + ((cur.score / cur.totalQuestions) * 100), 0);
      avgAccuracy = Math.round(totalScorePercent / totalAttemptsCount);
    }

    // 미해결 오답 개수
    const totalUnresolvedCount = notes.filter(n => !n.resolved).length;

    return { totalStudentsCount, totalAttemptsCount, avgAccuracy, totalUnresolvedCount };
  }, [students, attempts, notes]);

  // 2. 학생별 평균 정답률 분석 데이터 (Recharts 차트용)
  const chartData = React.useMemo(() => {
    return students.map(s => {
      const sAttempts = attempts.filter(att => att.studentId === s.id);
      let avgScore = 0;
      if (sAttempts.length > 0) {
        const totalScorePercent = sAttempts.reduce((acc, cur) => acc + ((cur.score / cur.totalQuestions) * 100), 0);
        avgScore = Math.round(totalScorePercent / sAttempts.length);
      }
      return {
        name: s.name,
        '평균 정답률 (%)': avgScore,
        'XP 점수': s.totalPoints || 0
      };
    }).slice(0, 10); // 최대 상위 10명만 비교 시각화
  }, [students, attempts]);

  // 3. 최다 오답 문항 분석 Top 5 데이터 준비 (교수학습 지도자료 활용 가능)
  const topFailedQuestions = React.useMemo(() => {
    const counts: { [key: string]: { question: string; count: number; lesson: string; type: string; answer: string } } = {};
    
    notes.forEach(note => {
      if (!note.resolved) {
        const key = note.question;
        if (counts[key]) {
          counts[key].count += note.count;
        } else {
          counts[key] = {
            question: note.question.replace(/\n.*/g, ''), // 줄바꿈 뒤 옵션 제거 깔끔화
            count: note.count,
            lesson: note.lessonId === 'lesson3' ? 'Lesson 3' : 'Lesson 6',
            type: note.type === 'word' ? '단어' : note.type === 'phrase' ? '어구' : '문장',
            answer: note.correctAnswer
          };
        }
      }
    });

    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [notes]);

  // 검색어 필터링 적용된 학생 리스트
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 현재 선택된 상세 분석용 학생 정보
  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const selectedStudentAttempts = attempts.filter(att => att.studentId === selectedStudentId);
  const selectedStudentNotes = notes.filter(n => n.studentId === selectedStudentId);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6" id="teacher-dashboard-root">
      
      {/* 1. 상단 타이틀 바 (High Density Modern Bar) */}
      <div className="bg-white border border-slate-200 p-4.5 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4" id="teacher-header">
        <div className="text-center sm:text-left">
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <span className="text-2xl">👨‍🏫</span>
            <h1 className="text-lg font-display font-black text-slate-900 uppercase tracking-tight">학급 실시간 모니터링 관리실</h1>
          </div>
          <p className="text-slate-400 text-xs mt-0.5 font-medium">학생들의 학습 성취도, 오답률, 진척 현황을 real-time으로 분석 및 피드백 전송합니다.</p>
        </div>
        <button
          id="teacher-logout-btn"
          onClick={onLogout}
          className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 border border-slate-200 hover:border-rose-200 rounded-lg transition flex items-center gap-1.5 font-bold text-xs shadow-sm cursor-pointer"
        >
          <LogOut size={14} />
          <span>관리실 퇴장</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl shadow-sm gap-3">
          <RefreshCw size={36} className="text-blue-600 animate-spin" />
          <h4 className="font-display font-bold text-slate-800 text-sm">학생 학습 현황 실시간 동기화 중...</h4>
          <p className="text-xs text-slate-400 font-medium">Firestore DB로부터 전체 학생 데이터를 로드 중입니다.</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* 2. 학급 전체 핵심 스탯 카드 (High Density Flat Cards) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4.5" id="teacher-stats-overview">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg shrink-0 border border-blue-100 shadow-inner">
                <Users size={20} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">Total Students</p>
                <h4 className="text-xl font-mono font-black text-slate-900 mt-0.5">{classStats.totalStudentsCount}명</h4>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg shrink-0 border border-emerald-100 shadow-inner">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">Class Average</p>
                <h4 className="text-xl font-mono font-black text-emerald-600 mt-0.5">{classStats.avgAccuracy}%</h4>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg shrink-0 border border-amber-100 shadow-inner">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">Quiz Submits</p>
                <h4 className="text-xl font-mono font-black text-amber-600 mt-0.5">{classStats.totalAttemptsCount}회</h4>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center gap-3.5">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg shrink-0 border border-rose-100 shadow-inner">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider font-mono">Active Weaknesses</p>
                <h4 className="text-xl font-mono font-black text-rose-600 mt-0.5">{classStats.totalUnresolvedCount}개</h4>
              </div>
            </div>
          </div>

          {/* 3. 학생 성취도 가시화 차트 & 최다 오답 Top 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 가. 학생별 성취도 그래프 (바 차트) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col justify-between">
              <div className="border-b border-slate-100 pb-2.5 mb-4">
                <h3 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider">📊 학생별 평균 퀴즈 정답률 시각화</h3>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">평가 데이터 기준 학생별 평균 성공률 그래프 (최대 상위 10명)</p>
              </div>

              {chartData.length > 0 && classStats.totalAttemptsCount > 0 ? (
                <div className="h-60 w-full font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fontWeight: 'bold' }} stroke="#94a3b8" />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }} />
                      <Bar dataKey="평균 정답률 (%)" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-60 flex flex-col items-center justify-center text-center border border-dashed border-slate-200 bg-slate-50 rounded-lg text-slate-400">
                  <p className="text-xs font-bold font-medium">학생들의 단원 평가 결과가 누적되면 그래프가 실시간으로 표시됩니다.</p>
                </div>
              )}
            </div>

            {/* 나. 최다 오답 문항 분석 Top 5 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="border-b border-slate-100 pb-2.5 mb-4">
                <h3 className="font-display font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="text-rose-500">🔥</span>
                  <span>단원별 취약 오답 지문 Top 5</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">학급 전체에서 가장 많이 누적 오답을 기록한 문항 분석</p>
              </div>

              <div className="space-y-2.5 my-auto">
                {topFailedQuestions.length > 0 ? (
                  topFailedQuestions.map((q, idx) => (
                    <div key={idx} className="p-2.5 bg-rose-50/50 border border-rose-100 rounded-lg text-[11px] flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wide">
                          {idx + 1}st · {q.count} fails
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">{q.lesson} ({q.type})</span>
                      </div>
                      <p className="font-bold text-slate-800 truncate">Q. {q.question}</p>
                      <p className="text-[9px] text-emerald-700 font-bold font-mono">CORRECT: {q.answer}</p>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-400 text-xs font-semibold leading-relaxed border border-dashed border-slate-200 bg-slate-50 rounded-lg">
                    미해결 오답 문항이 없습니다.<br />학급의 성취도가 대단히 높습니다. 👍
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. 실시간 학생 리스트 & 개별 상세 피드백 섹션 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 가. 학생 관리 목록 */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm lg:col-span-1 flex flex-col justify-between min-h-[460px]">
              <div className="space-y-3.5 mb-4">
                <div className="border-b border-slate-100 pb-2.5">
                  <h3 className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider">👤 학생 학습 현황 목록</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-medium">원클릭하면 오른쪽 정밀진단 모듈에 즉시 연동됩니다.</p>
                </div>

                {/* 검색 바 */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input
                    id="student-search-input"
                    type="text"
                    placeholder="이름으로 학생 신속 검색..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* 학생 스크롤 목록 */}
              <div className="flex-1 overflow-y-auto max-h-[300px] space-y-2 pr-1" id="teacher-students-list">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((st) => {
                    const isSelected = selectedStudentId === st.id;
                    const sAttempts = attempts.filter(a => a.studentId === st.id);
                    const unresolvedCount = notes.filter(n => n.studentId === st.id && !n.resolved).length;
                    
                    return (
                      <button
                        id={`student-list-item-${st.id}`}
                        key={st.id}
                        onClick={() => setSelectedStudentId(st.id)}
                        className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                          isSelected 
                            ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-1 ring-blue-500' 
                            : 'border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[11px] flex items-center justify-center rounded">
                            {st.name.substring(0, 2)}
                          </span>
                          <div>
                            <h4 className="font-bold text-slate-800 text-xs">{st.name}</h4>
                            <p className="text-[9px] text-slate-400 font-bold font-mono mt-0.5">EVAL {sAttempts.length} · {st.totalPoints || 0} XP</p>
                          </div>
                        </div>

                        {unresolvedCount > 0 ? (
                          <span className="px-1.5 py-0.5 bg-rose-50 text-rose-600 rounded text-[9px] font-bold font-mono border border-rose-100">
                            ERR {unresolvedCount}
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold font-mono border border-emerald-100">
                            CLEAR
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-xs text-slate-400 font-semibold font-mono uppercase">No Results Found</div>
                )}
              </div>
            </div>

            {/* 나. 선택 학생 상세 분석 및 실시간 피드백 한마디 전송 패널 */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm lg:col-span-2 min-h-[460px]">
              {selectedStudent ? (
                <div className="flex flex-col justify-between h-full space-y-4">
                  {/* 상단 학생 식별 및 요약 */}
                  <div>
                    <div className="border-b border-slate-100 pb-3 mb-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                      <div>
                        <div className="flex items-center gap-2 justify-center sm:justify-start">
                          <h3 className="font-display font-bold text-slate-800 text-sm">{selectedStudent.name} 학생 실시간 학습 정밀 진단</h3>
                          <span className="px-2 py-0.5 bg-blue-50 border border-blue-100 text-blue-700 text-[9px] font-mono font-bold rounded">{selectedStudent.totalPoints || 0} XP</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 font-medium">강약점 분석 데이터를 토대로 1:1 맞춤형 지도의견을 실시간 송출해 보세요.</p>
                      </div>
                    </div>

                    {/* 평가 기록 이력 테이블 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                        <h4 className="font-display font-bold text-[10px] text-slate-500 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
                          <FileText size={12} className="text-blue-500" />
                          <span>단원 평가 도전 히스토리 ({selectedStudentAttempts.length}회)</span>
                        </h4>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                          {selectedStudentAttempts.length > 0 ? (
                            selectedStudentAttempts.map((att, i) => (
                              <div key={i} className="p-2 bg-white border border-slate-200 rounded text-[10px] flex items-center justify-between font-semibold">
                                <span className="text-slate-700">{att.lessonId === 'lesson3' ? 'Lesson 3' : 'Lesson 6'}</span>
                                <div className="flex items-center gap-1.5 font-mono">
                                  <span className="text-slate-400 text-[9px]">{att.createdAt?.seconds ? new Date(att.createdAt.seconds * 1000).toLocaleDateString('ko-KR') : '방금'}</span>
                                  <span className={`px-1 rounded text-[9px] font-bold ${att.score >= 8 ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>{att.score * 10}점</span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-slate-400 py-6 text-center font-bold">도전 평가 로그가 기록되지 않았습니다.</p>
                          )}
                        </div>
                      </div>

                      {/* 학생 오답노트 디테일 조회 */}
                      <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                        <h4 className="font-display font-bold text-[10px] text-slate-500 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
                          <AlertCircle size={12} className="text-rose-500" />
                          <span>현재 미해결 오답 목록 ({selectedStudentNotes.filter(n => !n.resolved).length}개)</span>
                        </h4>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1 font-medium">
                          {selectedStudentNotes.filter(n => !n.resolved).length > 0 ? (
                            selectedStudentNotes.filter(n => !n.resolved).map((note, i) => (
                              <div key={i} className="p-2 bg-white border border-rose-100 rounded text-[10px] flex flex-col gap-0.5">
                                <div className="flex items-center justify-between text-[8px] font-bold text-slate-400 font-mono">
                                  <span>{note.lessonId === 'lesson3' ? 'Lesson 3' : 'Lesson 6'} ({note.type})</span>
                                  <span className="text-rose-600">누적오답: {note.count}회</span>
                                </div>
                                <p className="font-bold text-slate-800 truncate">Q. {note.question}</p>
                                <p className="text-[9px] text-rose-600 font-bold font-mono">제출: {note.selectedAnswer || '(없음)'} → 정답: {note.correctAnswer}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-emerald-600 py-6 text-center font-bold font-mono uppercase tracking-wide">Excellent! No Weaknesses ✓</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 하단 1:1 맞춤 피드백 전송 양식 */}
                  <div className="border border-blue-100 rounded-lg p-3.5 bg-blue-50/20">
                    <form onSubmit={handleSendFeedback} className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <MessageSquare size={14} className="text-blue-600" />
                          <span>{selectedStudent.name} 학생에게 전송할 1:1 맞춤 피드백</span>
                        </label>
                        <span className="text-[8px] text-blue-500 font-semibold font-mono uppercase">Direct Live Stream</span>
                      </div>

                      <div className="relative">
                        <textarea
                          id="feedback-text-area"
                          rows={2.5}
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          placeholder="예: 오늘 Lesson 3 퀴즈 최고점을 진심으로 축하해요! 오답노트에 추가된 단어 'borrow'도 다시 한번 복습해서 완벽히 극복해봅시다. 아자아자! 😊"
                          className="w-full p-3 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 bg-white placeholder-slate-400"
                          maxLength={300}
                        />
                        <div className="absolute right-2.5 bottom-2 text-[9px] font-bold font-mono text-slate-400">
                          {feedbackText.length} / 300
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          {feedbackSuccess && (
                            <span className="text-emerald-700 font-bold text-xs animate-pulse">✓ 지도 피드백 실시간 연동 완료!</span>
                          )}
                        </div>
                        <button
                          id="feedback-submit-btn"
                          type="submit"
                          disabled={isSendingFeedback || !feedbackText.trim()}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold rounded-lg transition flex items-center gap-1.5 text-xs shadow-sm cursor-pointer active:scale-95"
                        >
                          {isSendingFeedback ? (
                            <>
                              <RefreshCw size={12} className="animate-spin" />
                              <span>전송 중...</span>
                            </>
                          ) : (
                            <>
                              <Send size={12} />
                              <span>피드백 전송</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
                  <p className="text-xs font-bold font-medium">학생 현황 목록에서 특정 학생을 선택하면 상세 실시간 진단 프로필이 여기에 표시됩니다.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Student, LessonData } from './types';
import { db } from './firebase';
import { collection, query, getDocs, addDoc, doc, setDoc, getDoc } from 'firebase/firestore';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import StudyMode from './components/StudyMode';
import EvaluationMode from './components/EvaluationMode';
import IncorrectNotes from './components/IncorrectNotes';
import { 
  GraduationCap, 
  User, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  Compass, 
  RefreshCw, 
  Settings, 
  Lock,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [role, setRole] = useState<'select' | 'student' | 'teacher'>('select');
  const [studentNameInput, setStudentNameInput] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);

  // 교사 접근을 위한 간이 비번 상태
  const [teacherPass, setTeacherPass] = useState('');
  const [teacherAuthError, setTeacherAuthError] = useState(false);

  // 학생 모드 전용 뷰 ('dashboard' | 'study' | 'quiz' | 'notes')
  const [studentView, setStudentView] = useState<'dashboard' | 'study' | 'quiz' | 'notes'>('dashboard');
  const [activeLesson, setActiveLesson] = useState<LessonData | null>(null);

  // Firestore에서 모든 등록된 학생 목록 가져오기 (학생들이 본인 이름 고르거나 가입할 수 있도록)
  const fetchStudentsList = async () => {
    setLoadingStudents(true);
    try {
      const q = query(collection(db, 'students'));
      const snapshot = await getDocs(q);
      const list: Student[] = [];
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() } as Student);
      });
      // 가나다 이름순 정렬
      list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
      setAllStudents(list);
    } catch (err) {
      console.error("학생 목록 동기화 중 에러 발생: ", err);
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (role === 'select') {
      fetchStudentsList();
    }
  }, [role]);

  // 간이 학생 등록 및 로그인 핸들러
  const handleStudentJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentNameInput.trim()) return;

    setIsCreatingStudent(true);
    const normalizedName = studentNameInput.trim();

    try {
      // 1. 이미 존재하는 이름인지 검사
      const existing = allStudents.find(s => s.name.toLowerCase() === normalizedName.toLowerCase());
      if (existing) {
        setSelectedStudent(existing);
        setRole('student');
        setStudentView('dashboard');
        setStudentNameInput('');
        return;
      }

      // 2. 존재하지 않으면 Firestore에 학생 생성 및 로그인
      const studentId = 'st_' + Date.now();
      const newStudent: Student = {
        id: studentId,
        name: normalizedName,
        createdAt: new Date(),
        totalPoints: 0
      };

      await setDoc(doc(db, 'students', studentId), newStudent);
      setSelectedStudent(newStudent);
      setRole('student');
      setStudentView('dashboard');
      setStudentNameInput('');
    } catch (err) {
      console.error("새 학생 계정 생성 실패: ", err);
      alert("학습관 계정 생성에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setIsCreatingStudent(false);
    }
  };

  const handleSelectExistingStudent = (student: Student) => {
    setSelectedStudent(student);
    setRole('student');
    setStudentView('dashboard');
  };

  // 교사용 대시보드 로그인 핸들러
  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // 간이 보안 코드 0000 으로 진입 가능하도록 설정
    if (teacherPass === '0000' || teacherPass === 'sulab2026') {
      setRole('teacher');
      setTeacherPass('');
      setTeacherAuthError(false);
    } else {
      setTeacherAuthError(true);
    }
  };

  const handleLogout = () => {
    setRole('select');
    setSelectedStudent(null);
    setStudentView('dashboard');
    setActiveLesson(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 selection:bg-blue-500 selection:text-white pb-12" id="app-viewport-root">
      
      {/* 🚀 전반적 브랜딩 내비바 헤더 (High Density Dark Theme) */}
      <header className="bg-slate-900 border-b border-slate-800 shadow-lg py-3 px-6 sticky top-0 z-40 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-900/30">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="text-base font-display font-black text-white tracking-tight flex items-center gap-1.5">
              CLASS-SYNC <span className="text-blue-400 font-extrabold text-xs bg-slate-800 px-2 py-0.5 rounded border border-slate-700">ENGLISH</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">초등 영어 맞춤형 학습관 v2.4</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300 bg-slate-800/80 border border-slate-700/50 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
          <span className="font-mono">Live Sync Active</span>
        </div>
      </header>

      {/* 🌟 역할 선택 및 게이트웨이 화면 */}
      {role === 'select' && (
        <main className="max-w-4xl mx-auto px-4 pt-8 md:pt-12 space-y-10" id="select-role-gateway">
          
          {/* 가. 슬로건 웰컴 섹션 */}
          <div className="text-center space-y-2">
            <span className="px-2.5 py-0.5 bg-blue-500/10 border border-blue-500/20 text-blue-600 rounded text-xs font-extrabold uppercase tracking-widest font-mono">
              Grade 1 - 6 English Platform
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900 tracking-tight leading-tight">
              매일 한 걸음씩, <br className="sm:hidden" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-600">영어 마스터 대시보드! 🚀</span>
            </h2>
            <p className="text-slate-500 text-xs max-w-lg mx-auto font-medium">
              어렵게 느껴졌던 초등 영어를 단어 뒤집기 공부와 게임형 단원 평가 퀴즈로 정복해보세요. 틀린 문제는 오답노트가 실시간으로 기억해 준답니다!
            </p>
          </div>

          {/* 나. 학생 / 교사 선택 게이트웨이 그리드 (High Density Flat Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* 1. 학생 가입 및 접속 영역 */}
            <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm border border-slate-200 space-y-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎒</span>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900 uppercase tracking-tight">학생 공부방 로그인</h3>
                  <p className="text-xs text-slate-400 font-medium">자신의 이름을 입력하거나 아래 등록된 목록에서 선택하여 학습을 시작하세요.</p>
                </div>
              </div>

              {/* 신규 등록 폼 */}
              <form onSubmit={handleStudentJoin} className="space-y-3 pt-3 border-t border-slate-100">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">내 이름으로 새 공부방 만들기</label>
                <div className="flex gap-2">
                  <input
                    id="gateway-student-name-input"
                    type="text"
                    required
                    placeholder="이름 입력 (예: 김민지)"
                    value={studentNameInput}
                    onChange={(e) => setStudentNameInput(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder-slate-400"
                  />
                  <button
                    id="gateway-student-submit-btn"
                    type="submit"
                    disabled={isCreatingStudent || !studentNameInput.trim()}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-xs shrink-0 flex items-center gap-1.5 shadow-sm disabled:opacity-40 cursor-pointer"
                  >
                    {isCreatingStudent ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <>
                        <span>공부방 열기</span>
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* 기존 등록된 학생 목록 리스트 */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">이미 등록된 학급 학생</span>
                  <button 
                    id="refresh-students-btn"
                    onClick={fetchStudentsList} 
                    className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
                  >
                    <RefreshCw size={10} className={loadingStudents ? "animate-spin" : ""} />
                    새로고침
                  </button>
                </div>

                {loadingStudents ? (
                  <div className="py-6 text-center text-xs text-slate-400 font-bold flex items-center justify-center gap-2">
                    <RefreshCw className="animate-spin text-blue-500" size={12} />
                    <span>학생 동기화 중...</span>
                  </div>
                ) : allStudents.length === 0 ? (
                  <p className="text-[11px] text-slate-400 py-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 font-semibold">아직 등록된 학생이 없습니다.<br />위 이름 입력창에서 1초 만에 새 학생을 추가해보세요!</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                    {allStudents.map((st) => (
                      <button
                        id={`select-student-btn-${st.id}`}
                        key={st.id}
                        onClick={() => handleSelectExistingStudent(st)}
                        className="p-2.5 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 rounded-lg text-left transition flex items-center gap-2 group cursor-pointer"
                      >
                        <User size={13} className="text-slate-400 group-hover:text-blue-500 transition-colors shrink-0" />
                        <span className="text-xs font-bold text-slate-700 truncate">{st.name}</span>
                        <span className="text-[9px] font-mono font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded ml-auto shrink-0">{st.totalPoints || 0} XP</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 2. 교사용 관리실 게이트 영역 */}
            <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm border border-slate-200 space-y-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">👨‍🏫</span>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900 uppercase tracking-tight">교사용 모니터링 관리실</h3>
                  <p className="text-xs text-slate-400 font-medium">실시간 학급 학생들의 성취도, 오답률, 성적 진척도를 감시 분석하세요.</p>
                </div>
              </div>

              <form onSubmit={handleTeacherLogin} className="space-y-3.5 pt-3 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">교사용 비밀 번호 입력</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      id="teacher-password-input"
                      type="password"
                      required
                      placeholder="초기 번호 '0000' 입력"
                      value={teacherPass}
                      onChange={(e) => {
                        setTeacherPass(e.target.value);
                        setTeacherAuthError(false);
                      }}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder-slate-400"
                    />
                  </div>
                  {teacherAuthError && (
                    <p className="text-[10px] text-red-600 font-bold font-mono">암호가 올바르지 않습니다. (설정 힌트: '0000')</p>
                  )}
                </div>

                <button
                  id="teacher-gateway-submit"
                  type="submit"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>교사용 대시보드 입장하기</span>
                  <ArrowRight size={14} />
                </button>
              </form>

              {/* 간이 공지 및 설명 */}
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-slate-500 text-[11px] leading-relaxed font-semibold">
                📌 <strong className="text-slate-700">관리자 실시간 동기화 목록:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li>학생별 정답률 비교 시각화 바 차트 (Recharts)</li>
                  <li>학생 개인 성취로그 정밀 진단 및 상세 오답 리스트 실시간 연동</li>
                  <li>1:1 맞춤형 지도의견 피드백 무선 전달 기능</li>
                </ul>
              </div>
            </div>

          </div>
        </main>
      )}

      {/* 🎒 학생 공부방 공간 */}
      {role === 'student' && selectedStudent && (
        <main>
          {studentView === 'dashboard' && (
            <StudentDashboard
              student={selectedStudent}
              onLogout={handleLogout}
              onStartStudy={(lesson) => {
                setActiveLesson(lesson);
                setStudentView('study');
              }}
              onStartQuiz={(lesson) => {
                setActiveLesson(lesson);
                setStudentView('quiz');
              }}
              onViewNotes={() => setStudentView('notes')}
            />
          )}

          {studentView === 'study' && activeLesson && (
            <StudyMode
              lesson={activeLesson}
              onBack={() => {
                setStudentView('dashboard');
                setActiveLesson(null);
                // 실시간 누적 XP 업데이트 위해 fetch
                fetchStudentsList();
              }}
            />
          )}

          {studentView === 'quiz' && activeLesson && (
            <EvaluationMode
              lesson={activeLesson}
              student={selectedStudent}
              onBack={() => {
                setStudentView('dashboard');
                setActiveLesson(null);
                // 점수 업데이트 위해 fetch
                fetchStudentsList();
              }}
            />
          )}

          {studentView === 'notes' && (
            <IncorrectNotes
              student={selectedStudent}
              onBack={() => {
                setStudentView('dashboard');
                fetchStudentsList();
              }}
            />
          )}
        </main>
      )}

      {/* 👨‍🏫 교사용 대시보드 공간 */}
      {role === 'teacher' && (
        <main>
          <TeacherDashboard onLogout={handleLogout} />
        </main>
      )}

    </div>
  );
}

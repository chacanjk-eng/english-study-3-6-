import React, { useState, useEffect } from 'react';
import { LessonData, Student, IncorrectQuestion, QuizAttempt, IncorrectNote } from '../types';
import TTSButton from './TTSButton';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc, getDoc, setDoc, query, where, getDocs } from 'firebase/firestore';
import { ArrowLeft, Check, X, Award, Play, AlertCircle, ChevronRight, Volume2, Sparkles, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EvaluationModeProps {
  lesson: LessonData;
  student: Student;
  onBack: () => void;
}

export default function EvaluationMode({ lesson, student, onBack }: EvaluationModeProps) {
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [draggedOrder, setDraggedOrder] = useState<string[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [incorrectList, setIncorrectAnswers] = useState<IncorrectQuestion[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const currentQuiz = lesson.quizzes[currentQuizIndex];
  
  // TTS 듣기 퀴즈인 경우 자동으로 첫 1회 재생해 주기
  useEffect(() => {
    if (currentQuiz && currentQuiz.questionType === 'listen-match' && currentQuiz.englishAudioText) {
      const timer = setTimeout(() => {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(currentQuiz.englishAudioText);
          utterance.lang = 'en-US';
          utterance.rate = 0.85;
          window.speechSynthesis.speak(utterance);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentQuizIndex]);

  if (!currentQuiz && !quizFinished) {
    return <div className="p-8 text-center text-gray-500 font-bold">퀴즈 데이터를 불러오지 못했습니다.</div>;
  }

  // drag-order 옵션을 뒤섞거나 초기화용 단어 칩 목록 생성
  const handleWordClick = (word: string) => {
    if (quizSubmitted) return;
    if (draggedOrder.includes(word)) {
      setDraggedOrder(prev => prev.filter(w => w !== word));
    } else {
      setDraggedOrder(prev => [...prev, word]);
    }
  };

  const checkAnswer = () => {
    if (quizSubmitted) return;

    let isCorrect = false;
    let studentAnswerString = "";

    if (currentQuiz.questionType === 'drag-order') {
      const correctArr = currentQuiz.answer as string[];
      isCorrect = 
        draggedOrder.length === correctArr.length &&
        draggedOrder.every((val, i) => val === correctArr[i]);
      studentAnswerString = draggedOrder.join(" ");
    } else {
      isCorrect = selectedOption === (currentQuiz.answer as string);
      studentAnswerString = selectedOption || "";
    }

    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      const incorrectItem: IncorrectQuestion = {
        questionId: currentQuiz.id,
        type: currentQuiz.type,
        question: currentQuiz.question,
        options: currentQuiz.options,
        correctAnswer: Array.isArray(currentQuiz.answer) ? currentQuiz.answer.join(" ") : currentQuiz.answer,
        selectedAnswer: studentAnswerString,
        lessonId: lesson.id
      };
      setIncorrectAnswers(prev => [...prev, incorrectItem]);
    }

    setQuizSubmitted(true);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setDraggedOrder([]);
    setQuizSubmitted(false);

    if (currentQuizIndex < lesson.quizzes.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setQuizFinished(true);
    setIsSaving(true);

    try {
      const finalScore = score;
      const totalQuestions = lesson.quizzes.length;
      const addedPoints = finalScore * 10; // 정답 하나당 10점

      // 1. 퀴즈 도전 이력 저장 (quiz_attempts 컬렉션)
      const attemptData: Omit<QuizAttempt, 'id'> = {
        studentId: student.id,
        studentName: student.name,
        lessonId: lesson.id,
        score: finalScore,
        totalQuestions,
        incorrectAnswers: incorrectList,
        createdAt: new Date()
      };
      await addDoc(collection(db, 'quiz_attempts'), attemptData);

      // 2. 학생 누적 점수 갱신 (students 컬렉션)
      const studentDocRef = doc(db, 'students', student.id);
      const studentSnap = await getDoc(studentDocRef);
      if (studentSnap.exists()) {
        const currentPoints = studentSnap.data().totalPoints || 0;
        await updateDoc(studentDocRef, {
          totalPoints: currentPoints + addedPoints
        });
      }

      // 3. 오답노트 저장 (incorrect_notes 컬렉션)
      // 각 오답을 확인하여 Firestore에 등록 또는 오답 횟수(count) 증가
      for (const inc of incorrectList) {
        const noteId = `${student.id}_${inc.questionId}`;
        const noteRef = doc(db, 'incorrect_notes', noteId);
        const noteSnap = await getDoc(noteRef);

        if (noteSnap.exists()) {
          const currentCount = noteSnap.data().count || 1;
          await updateDoc(noteRef, {
            count: currentCount + 1,
            selectedAnswer: inc.selectedAnswer,
            resolved: false, // 재발생 시 다시 미해결 상태로 변경
            createdAt: new Date()
          });
        } else {
          const newNote: IncorrectNote = {
            id: noteId,
            studentId: student.id,
            lessonId: lesson.id,
            type: inc.type,
            question: inc.question,
            options: inc.options || [],
            correctAnswer: inc.correctAnswer,
            selectedAnswer: inc.selectedAnswer,
            count: 1,
            resolved: false,
            createdAt: new Date()
          };
          await setDoc(noteRef, newNote);
        }
      }
    } catch (err) {
      console.error("퀴즈 결과 저장 중 에러 발생: ", err);
    } finally {
      setIsSaving(false);
    }
  };

  const progressPercent = Math.round(((currentQuizIndex) / lesson.quizzes.length) * 100);
  const correctArr = Array.isArray(currentQuiz?.answer) ? currentQuiz.answer : [];

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6" id="evaluation-mode-container">
      {/* 퀴즈 진행 중 화면 */}
      {!quizFinished ? (
        <div>
          {/* 상단 진행률 정보 */}
          <div className="flex items-center justify-between mb-4">
            <button
              id="quiz-exit-btn"
              onClick={() => {
                if (window.confirm("정말로 평가를 중단하고 나가시겠습니까? 현재까지의 점수는 저장되지 않습니다.")) {
                  onBack();
                }
              }}
              className="flex items-center text-slate-500 hover:text-rose-600 font-bold text-xs transition cursor-pointer"
            >
              <ArrowLeft className="mr-1.5" size={16} />
              <span>평가 중단</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                문제 {currentQuizIndex + 1} / {lesson.quizzes.length}
              </span>
              <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded text-[11px]">
                맞춘 개수: {score}
              </span>
            </div>
          </div>

          {/* 게이지 바 */}
          <div className="mb-5 bg-slate-200 rounded-full h-2 overflow-hidden border border-slate-100 shadow-inner" id="quiz-progress-indicator">
            <div 
              className="bg-blue-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* 문제 카드 본체 */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 md:p-6 mb-5" id="quiz-question-card">
            {/* 퀴즈 타입 배지 */}
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border border-amber-200">
                <span>{currentQuiz.type === 'word' ? '단어 문제' : currentQuiz.type === 'phrase' ? '어구 문제' : '문장 문제'}</span>
              </span>
              {currentQuiz.questionType === 'listen-match' && (
                <span className="text-[10px] text-blue-600 font-bold flex items-center gap-1 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">
                  <Volume2 size={12} className="animate-bounce" />
                  소리를 잘 들어보세요!
                </span>
              )}
            </div>

            {/* 질문 설명 */}
            <h3 className="text-base md:text-lg font-display font-bold text-slate-800 mb-5 leading-normal whitespace-pre-line flex gap-2">
              <span className="text-2xl select-none">{currentQuiz.imagePlaceholder || '📝'}</span>
              <span>{currentQuiz.question}</span>
            </h3>

            {/* 원어민 오디오 듣기 버튼 (Listen-match 또는 음성 지원용) */}
            {currentQuiz.englishAudioText && (
              <div className="flex items-center justify-center p-4 bg-blue-50/50 border border-blue-200 rounded-lg mb-5 gap-3">
                <TTSButton text={currentQuiz.englishAudioText} size={24} className="p-3 bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 transition-transform rounded shadow-sm" />
                <div className="text-left">
                  <p className="font-display font-bold text-slate-800 text-xs">영어 발음 청취</p>
                  <p className="text-[10px] text-slate-500 font-medium">버튼을 클릭하면 영어 발음을 반복해서 들을 수 있습니다.</p>
                </div>
              </div>
            )}

            {/* 질문 옵션 렌더링 */}
            <div className="space-y-2.5" id="quiz-answers-block">
              {/* 1. 객관식 및 듣기 선택형 퀴즈 */}
              {currentQuiz.questionType !== 'drag-order' && currentQuiz.options?.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrectOption = option === currentQuiz.answer;
                
                let optionStyle = "border-slate-200 hover:bg-slate-50 hover:border-blue-400";
                if (quizSubmitted) {
                  if (isCorrectOption) {
                    optionStyle = "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-100";
                  } else if (isSelected) {
                    optionStyle = "bg-rose-50 border-rose-400 text-rose-800 ring-1 ring-rose-100";
                  } else {
                    optionStyle = "opacity-50 border-slate-200 pointer-events-none";
                  }
                } else if (isSelected) {
                  optionStyle = "border-blue-500 bg-blue-50/50 text-blue-950 ring-1 ring-blue-200";
                }

                return (
                  <button
                    id={`quiz-option-${idx}`}
                    key={idx}
                    disabled={quizSubmitted}
                    onClick={() => setSelectedOption(option)}
                    className={`w-full text-left p-3.5 rounded-lg border-2 font-semibold transition-all flex items-center justify-between gap-3 text-sm cursor-pointer ${optionStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[11px] font-mono font-bold text-slate-500">
                        {idx + 1}
                      </span>
                      <span className="text-slate-800">{option}</span>
                    </div>
                    {quizSubmitted && isCorrectOption && (
                      <Check className="text-emerald-600" size={16} />
                    )}
                    {quizSubmitted && isSelected && !isCorrectOption && (
                      <X className="text-rose-600" size={16} />
                    )}
                  </button>
                );
              })}

              {/* 2. 어순 배열 클릭 퀴즈 (drag-order) */}
              {currentQuiz.questionType === 'drag-order' && (
                <div className="space-y-5">
                  {/* 단어 조각들이 맞추어지는 빈 칸 영역 */}
                  <div className="min-h-[60px] border-2 border-dashed border-blue-200 bg-blue-50/20 rounded-lg p-3 flex flex-wrap gap-2 items-center justify-center">
                    {draggedOrder.length === 0 ? (
                      <span className="text-[11px] font-bold text-slate-400">아래의 단어 카드를 순서대로 선택하여 정답 문장을 완성하세요!</span>
                    ) : (
                      draggedOrder.map((word, index) => (
                        <button
                          id={`chosen-word-${index}`}
                          key={index}
                          disabled={quizSubmitted}
                          onClick={() => handleWordClick(word)}
                          className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded shadow-sm text-xs border-b-2 border-blue-800 active:scale-95 transition cursor-pointer"
                        >
                          {word}
                        </button>
                      ))
                    )}
                  </div>

                  {/* 선택 가능한 단어 칩 목록 (무작위 배치처럼 보이기 위해 options 유지) */}
                  <div>
                    <p className="text-[10px] font-mono font-bold text-slate-400 mb-1.5 uppercase tracking-wider">단어 조각 카드 칩</p>
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {currentQuiz.options?.map((word, idx) => {
                        const isChosen = draggedOrder.includes(word);
                        return (
                          <button
                            id={`option-word-${idx}`}
                            key={idx}
                            disabled={quizSubmitted || isChosen}
                            onClick={() => handleWordClick(word)}
                            className={`px-3 py-1.5 rounded text-xs font-bold border transition-all cursor-pointer ${
                              isChosen 
                                ? 'bg-slate-100 text-slate-300 border-slate-100 scale-95 pointer-events-none' 
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 active:scale-95'
                            }`}
                          >
                            {word}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 정답 공개 시 정답 예시 가이드 */}
                  {quizSubmitted && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                      <p className="text-emerald-800 text-[10px] font-bold mb-1 uppercase tracking-wider font-mono">올바른 어순 정답 예제 ✨</p>
                      <p className="text-emerald-950 font-bold text-sm">{(currentQuiz.answer as string[]).join(" ")}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 하단 제출/다음 컨트롤 영역 */}
          <div className="flex justify-end gap-3">
            {!quizSubmitted ? (
              <button
                id="quiz-submit-btn"
                onClick={checkAnswer}
                disabled={
                  currentQuiz.questionType === 'drag-order' 
                    ? draggedOrder.length === 0 
                    : !selectedOption
                }
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 active:scale-95 transition disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 text-xs shadow-sm cursor-pointer"
              >
                <span>정답 제출하기</span>
                <ChevronRight size={14} />
              </button>
            ) : (
              <button
                id="quiz-next-btn"
                onClick={handleNext}
                className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 active:scale-95 transition flex items-center gap-1.5 text-xs shadow-sm cursor-pointer"
              >
                <span>{currentQuizIndex < lesson.quizzes.length - 1 ? '다음 문제' : '결과 확인하기'}</span>
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      ) : (
        // 퀴즈 결과 화면
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 text-center"
          id="quiz-result-container"
        >
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <Award size={36} className="animate-pulse" />
            </div>
          </div>

          <p className="text-blue-600 font-extrabold text-[10px] uppercase tracking-wider mb-1 font-mono">단원 학습 평가 마스터</p>
          <h2 className="text-xl font-display font-black text-slate-800 mb-1">성취 수준 종합 진단 결과</h2>
          <p className="text-slate-400 text-xs font-bold mb-6">{lesson.title} - {lesson.englishTitle}</p>

          {/* 스코어보드 */}
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mb-6">
            <div className="bg-blue-50/30 p-3 rounded-lg border border-blue-200">
              <p className="text-[10px] text-blue-600 font-bold mb-1 uppercase tracking-wider font-mono">정답 문항 비율</p>
              <h4 className="text-xl font-mono font-black text-slate-900">{score} / {lesson.quizzes.length}</h4>
            </div>
            <div className="bg-emerald-50/30 p-3 rounded-lg border border-emerald-200">
              <p className="text-[10px] text-emerald-600 font-bold mb-1 uppercase tracking-wider font-mono">성취 점수 보상</p>
              <h4 className="text-xl font-mono font-black text-emerald-700">+{score * 10} XP</h4>
            </div>
          </div>

          {/* 성취도 피드백 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-6 max-w-md mx-auto text-left">
            <div className="flex items-start gap-3">
              <div className="text-xl mt-0.5">
                {score >= 8 ? '🎉' : score >= 5 ? '👍' : '💪'}
              </div>
              <div>
                <h4 className="font-display font-bold text-slate-800 text-xs mb-1">
                  {score >= 8 ? '훌륭해요! 마스터 등급을 완벽히 획득했습니다.' : score >= 5 ? '멋진 성취예요! 오답을 조금 더 보완하면 완벽해요.' : '단원 내용을 복습한 다음 다시 퀴즈에 도전해봅시다.'}
                </h4>
                <p className="text-slate-500 text-[11px] leading-relaxed font-semibold">
                  {score >= 8 
                    ? '단원의 핵심 어휘 및 상호 작용 표현을 마스터하여 고득점을 달성하셨습니다. 교사용 정밀 관제판에 실시간 결과가 자동 동기화되었습니다.' 
                    : '아쉽게 틀린 문제들은 1:1 맞춤형 보충 학습을 돕기 위해 학생 개인 오답노트로 정밀하게 추가 분류되었습니다.'}
                </p>
              </div>
            </div>
          </div>

          {/* 틀린 오답 목록 표시 (요약) */}
          {incorrectList.length > 0 && (
            <div className="mb-6 text-left max-w-md mx-auto">
              <h4 className="font-display font-bold text-slate-500 text-[10px] mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                <AlertCircle size={12} className="text-rose-500" />
                <span>오답 보강 리스트 ({incorrectList.length}개)</span>
              </h4>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {incorrectList.map((inc, i) => (
                  <div key={i} className="p-2.5 bg-rose-50/30 border border-rose-100 rounded text-[11px] flex items-center justify-between gap-3 font-semibold">
                    <span className="text-rose-900 truncate flex-1">{inc.question.replace(/\n.*/g, '')}</span>
                    <span className="px-1.5 py-0.5 bg-rose-100 text-rose-700 rounded text-[9px] font-mono font-bold shrink-0">정답: {inc.correctAnswer}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 퇴장 버튼 */}
          <div className="flex flex-col gap-2 max-w-sm mx-auto">
            <button
              id="quiz-complete-confirm-btn"
              onClick={onBack}
              disabled={isSaving}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg active:scale-95 transition disabled:opacity-50 text-xs shadow-sm cursor-pointer"
            >
              {isSaving ? (
                <span className="flex items-center justify-center gap-1.5">
                  <RefreshCw className="animate-spin" size={12} />
                  <span>진단 결과 기록 중...</span>
                </span>
              ) : (
                <span>진단 완료 및 대시보드로 복귀</span>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

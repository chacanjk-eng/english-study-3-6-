import React, { useState } from 'react';
import { LessonData, WordItem, PhraseItem, SentenceItem } from '../types';
import TTSButton from './TTSButton';
import { ArrowLeft, BookOpen, Layers, CheckCircle2, RefreshCw, Star, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StudyModeProps {
  lesson: LessonData;
  onBack: () => void;
}

export default function StudyMode({ lesson, onBack }: StudyModeProps) {
  const [activeTab, setActiveTab] = useState<'words' | 'phrases' | 'sentences'>('words');
  const [currentIndex, setCurrentItemIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredItems, setMasteredItems] = useState<string[]>([]);

  // 탭 변경 시 상태 초기화
  const handleTabChange = (tab: 'words' | 'phrases' | 'sentences') => {
    setActiveTab(tab);
    setCurrentItemIndex(0);
    setIsFlipped(false);
  };

  const currentList = 
    activeTab === 'words' 
      ? lesson.words 
      : activeTab === 'phrases' 
        ? lesson.phrases 
        : lesson.sentences;

  const currentItem = currentList[currentIndex];

  const handleNext = () => {
    if (currentIndex < currentList.length - 1) {
      setCurrentItemIndex(prev => prev + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentItemIndex(prev => prev - 1);
      setIsFlipped(false);
    }
  };

  const toggleFlip = () => {
    setIsFlipped(prev => !prev);
  };

  const toggleMastered = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (masteredItems.includes(itemId)) {
      setMasteredItems(prev => prev.filter(id => id !== itemId));
    } else {
      setMasteredItems(prev => [...prev, itemId]);
    }
  };

  const progressPercent = Math.round(((currentIndex + 1) / currentList.length) * 100);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6" id="study-mode-container">
      {/* 상단 바 */}
      <div className="flex items-center justify-between mb-5">
        <button
          id="study-back-btn"
          onClick={onBack}
          className="flex items-center text-slate-600 hover:text-blue-600 transition font-bold text-xs cursor-pointer"
        >
          <ArrowLeft className="mr-1.5" size={16} />
          <span>단원 선택으로</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 bg-blue-50 border border-blue-200 text-blue-700 rounded text-xs font-bold uppercase tracking-wide">
            {lesson.title}
          </span>
          <span className="text-slate-400 text-xs font-bold hidden md:inline">{lesson.englishTitle}</span>
        </div>
      </div>

      {/* 학습 카테고리 탭 */}
      <div className="grid grid-cols-3 gap-2 mb-5" id="study-tab-navigation">
        <button
          id="tab-words"
          onClick={() => { setActiveTab('words'); setCurrentItemIndex(0); }}
          className={`py-2.5 px-3 rounded-lg font-bold transition text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 text-xs cursor-pointer ${
            activeTab === 'words'
              ? 'bg-blue-600 text-white border-blue-800 shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
          }`}
        >
          <BookOpen size={14} />
          <span>단어 공부 ({lesson.words.length})</span>
        </button>
        <button
          id="tab-phrases"
          onClick={() => { setActiveTab('phrases'); setCurrentItemIndex(0); }}
          className={`py-2.5 px-3 rounded-lg font-bold transition text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 text-xs cursor-pointer ${
            activeTab === 'phrases'
              ? 'bg-blue-600 text-white border-blue-800 shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
          }`}
        >
          <Layers size={14} />
          <span>어구 공부 ({lesson.phrases.length})</span>
        </button>
        <button
          id="tab-sentences"
          onClick={() => { setActiveTab('sentences'); setCurrentItemIndex(0); }}
          className={`py-2.5 px-3 rounded-lg font-bold transition text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 border-b-2 text-xs cursor-pointer ${
            activeTab === 'sentences'
              ? 'bg-blue-600 text-white border-blue-800 shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
          }`}
        >
          <CheckCircle2 size={14} />
          <span>문장 공부 ({lesson.sentences.length})</span>
        </button>
      </div>

      {/* 학습 진행률 바 */}
      <div className="mb-5 bg-slate-200 rounded-full h-2.5 overflow-hidden shadow-inner border border-slate-100" id="study-progress-bar">
        <div 
          className="bg-blue-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      {/* 카드 뷰어 */}
      <AnimatePresence mode="wait">
        <div className="perspective-1000 mb-6" key={`${activeTab}-${currentIndex}`}>
          <motion.div
            id={`study-card-${currentItem?.id}`}
            onClick={toggleFlip}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`w-full min-h-[320px] relative rounded-xl cursor-pointer select-none shadow-sm border p-6 flex flex-col justify-between transition-colors duration-200 ${
              isFlipped 
                ? 'bg-blue-50/50 border-blue-300' 
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            {/* 카드 상단 정보 */}
            <div className="flex items-center justify-between w-full">
              <span className="text-slate-400 font-mono text-[11px] font-bold">
                {currentIndex + 1} / {currentList.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  id={`mastery-star-${currentItem?.id}`}
                  onClick={(e) => toggleMastered(currentItem.id, e)}
                  className={`p-1.5 rounded transition-colors ${
                    masteredItems.includes(currentItem?.id)
                      ? 'text-amber-500 bg-amber-50 border border-amber-200'
                      : 'text-slate-300 hover:text-amber-500 bg-slate-50 border border-slate-100'
                  }`}
                  title={masteredItems.includes(currentItem?.id) ? "학습 완료 취소" : "외운 카드로 표시"}
                >
                  <Star size={16} fill={masteredItems.includes(currentItem?.id) ? "currentColor" : "none"} />
                </button>
                {/* 힌트 아이콘 */}
                <div className="text-blue-600 text-[10px] font-bold px-2 py-0.5 bg-blue-50 rounded border border-blue-100">
                  {isFlipped ? '한국어 뜻 공개됨' : '클릭해서 뜻 보기 ▲'}
                </div>
              </div>
            </div>

            {/* 카드 중앙 내용 (영어 / 한국어) */}
            <div className="my-auto py-4 flex flex-col items-center text-center">
              {!isFlipped ? (
                // 앞면 (영어)
                <div className="flex flex-col items-center">
                  <h3 className="text-3xl md:text-4xl font-display font-black text-slate-800 tracking-tight mb-3 flex items-center justify-center gap-2">
                    {activeTab === 'words' && (currentItem as WordItem).word}
                    {activeTab === 'phrases' && (currentItem as PhraseItem).phrase}
                    {activeTab === 'sentences' && (currentItem as SentenceItem).sentence}
                    <TTSButton 
                      text={
                        activeTab === 'words' 
                          ? (currentItem as WordItem).word 
                          : activeTab === 'phrases' 
                            ? (currentItem as PhraseItem).phrase 
                            : (currentItem as SentenceItem).sentence
                      }
                      size={20}
                    />
                  </h3>
                  
                  {/* 예시 문장 정보 */}
                  {activeTab !== 'sentences' && (currentItem as WordItem | PhraseItem).sentence && (
                    <div className="mt-3 max-w-md p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <p className="text-slate-700 font-bold text-xs mb-0.5 flex items-center justify-center gap-1.5">
                        <span>{(currentItem as WordItem | PhraseItem).sentence}</span>
                        <TTSButton text={(currentItem as WordItem | PhraseItem).sentence || ""} size={14} />
                      </p>
                      <p className="text-slate-400 text-[10px] font-bold">{(currentItem as WordItem | PhraseItem).sentenceMeaning}</p>
                    </div>
                  )}

                  {/* 문장 탭인 경우 상호 질문/답변 다이얼로그 가이드 */}
                  {activeTab === 'sentences' && (currentItem as SentenceItem).dialoguePartner && (
                    <div className="mt-3 max-w-md p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-left">
                      <p className="text-emerald-800 font-extrabold text-[10px] mb-1 uppercase tracking-wider">상황별 대화 짝꿍 💬</p>
                      <div className="flex items-center gap-1.5 text-xs text-emerald-950 font-bold mb-1">
                        <span>{(currentItem as SentenceItem).dialoguePartner}</span>
                        <TTSButton text={(currentItem as SentenceItem).dialoguePartner || ""} size={12} />
                      </div>
                      <p className="text-emerald-700 text-[11px] font-semibold">{(currentItem as SentenceItem).dialogueResponse}</p>
                    </div>
                  )}
                </div>
              ) : (
                // 뒷면 (뜻)
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center"
                >
                  <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-1 font-mono">Korean Meaning</p>
                  <h3 className="text-2xl md:text-3xl font-display font-black text-slate-950 leading-normal mb-4">
                    {currentItem?.meaning}
                  </h3>

                  {/* 뒷면에도 예시 문장의 한국어 번역 추가 강조 */}
                  {activeTab !== 'sentences' && (currentItem as WordItem | PhraseItem).sentenceMeaning && (
                    <div className="p-2 bg-blue-50/50 rounded border border-blue-200 max-w-sm">
                      <p className="text-blue-800 font-bold text-xs">{(currentItem as WordItem | PhraseItem).sentenceMeaning}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* 카드 하단 */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
              <span className="flex items-center gap-1 font-bold text-blue-600">
                <RefreshCw size={12} />
                <span>카드를 터치하면 뜻이 보입니다!</span>
              </span>
              {masteredItems.includes(currentItem?.id) && (
                <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5">
                  외운 카드 ✓
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* 네비게이션 컨트롤러 */}
      <div className="flex items-center justify-between gap-3" id="study-navigation-controls">
        <button
          id="study-prev-btn"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex-1 py-2.5 px-4 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 active:scale-95 transition flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none text-xs cursor-pointer"
        >
          이전 카드
        </button>
        <button
          id="study-flip-btn"
          onClick={toggleFlip}
          className="py-2.5 px-4 rounded-lg bg-blue-100 text-blue-700 font-bold hover:bg-blue-200 active:scale-95 transition flex items-center justify-center gap-1.5 text-xs cursor-pointer"
        >
          <RefreshCw size={14} />
          <span>뜻 뒤집기</span>
        </button>
        {currentIndex < currentList.length - 1 ? (
          <button
            id="study-next-btn"
            onClick={handleNext}
            className="flex-1 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold active:scale-95 transition flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            다음 카드
          </button>
        ) : (
          <button
            id="study-finish-btn"
            onClick={onBack}
            className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold active:scale-95 transition flex items-center justify-center gap-1.5 shadow-sm text-xs cursor-pointer"
          >
            공부 완료!
          </button>
        )}
      </div>

      {/* 학습 요약 팁 */}
      <div className="mt-6 bg-amber-50 border border-amber-200 p-3.5 rounded-lg flex items-start gap-3" id="study-tip-box">
        <div className="text-amber-500 text-xl font-bold mt-0.5">💡</div>
        <div>
          <h4 className="font-bold text-amber-900 text-xs mb-0.5">원어민 발음 리딩 팁</h4>
          <p className="text-amber-800 text-[11px] leading-relaxed font-semibold">
            단어 옆의 <Volume2 size={12} className="inline-block text-amber-600 mx-1" /> 버튼을 클릭하면 원어민의 정확한 억양과 소리를 들을 수 있습니다. 큰 소리로 눈과 입을 함께 열어 복창해 보세요!
          </p>
        </div>
      </div>
    </div>
  );
}

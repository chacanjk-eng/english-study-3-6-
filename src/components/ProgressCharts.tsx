import React from 'react';
import { QuizAttempt, IncorrectNote } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { BarChart3, TrendingUp, PieChart as PieIcon, Award } from 'lucide-react';

interface ProgressChartsProps {
  attempts: QuizAttempt[];
  notes: IncorrectNote[];
}

export default function ProgressCharts({ attempts, notes }: ProgressChartsProps) {
  
  // 1. 단원별 정답률 및 평균 점수 분석 데이터 준비
  const lessonStats = React.useMemo(() => {
    const stats: { [key: string]: { totalScore: number; count: number; title: string } } = {
      'lesson3': { totalScore: 0, count: 0, title: 'Lesson 3' },
      'lesson6': { totalScore: 0, count: 0, title: 'Lesson 6' }
    };

    attempts.forEach(att => {
      const lid = att.lessonId;
      if (stats[lid]) {
        // att.score는 정답 개수 (보통 10문제)
        const percentScore = (att.score / att.totalQuestions) * 100;
        stats[lid].totalScore += percentScore;
        stats[lid].count += 1;
      }
    });

    return Object.keys(stats).map(key => {
      const avg = stats[key].count > 0 ? Math.round(stats[key].totalScore / stats[key].count) : 0;
      return {
        name: stats[key].title,
        '평균 정답률 (%)': avg,
        '시도 횟수': stats[key].count
      };
    });
  }, [attempts]);

  // 2. 오답 카테고리별(단어/어구/문장) 분포도 데이터 준비
  const errorDistribution = React.useMemo(() => {
    let wordCount = 0;
    let phraseCount = 0;
    let sentenceCount = 0;

    // unresolved(미해결) 오답만을 대상으로 카운트
    notes.forEach(note => {
      if (!note.resolved) {
        if (note.type === 'word') wordCount += note.count;
        else if (note.type === 'phrase') phraseCount += note.count;
        else if (note.type === 'sentence') sentenceCount += note.count;
      }
    });

    const total = wordCount + phraseCount + sentenceCount;

    return [
      { name: '단어 오답', value: wordCount, color: '#f43f5e' }, // rose-500
      { name: '어구 오답', value: phraseCount, color: '#f59e0b' }, // amber-500
      { name: '문장 오답', value: sentenceCount, color: '#3b82f6' }  // blue-500
    ].filter(item => item.value > 0); // 0개인 카테고리는 표시하지 않음
  }, [notes]);

  // 3. 최근 정답률 변화 트렌드 데이터 준비
  const trendData = React.useMemo(() => {
    // 최근 7회의 퀴즈 시도 기록을 시간순(오래된 순 -> 최근 순)으로 정렬
    const sorted = [...attempts]
      .sort((a, b) => {
        const dateA = a.createdAt?.seconds ? a.createdAt.seconds : new Date(a.createdAt).getTime() / 1000;
        const dateB = b.createdAt?.seconds ? b.createdAt.seconds : new Date(b.createdAt).getTime() / 1000;
        return dateA - dateB;
      })
      .slice(-7);

    return sorted.map((att, index) => {
      const date = att.createdAt?.seconds 
        ? new Date(att.createdAt.seconds * 1000).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })
        : new Date(att.createdAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
      
      return {
        index: `시도 ${index + 1}`,
        date,
        '나의 점수': Math.round((att.score / att.totalQuestions) * 100),
        '단원': att.lessonId === 'lesson3' ? 'L3' : 'L6'
      };
    });
  }, [attempts]);

  // 성취 수치 요약
  const summary = React.useMemo(() => {
    const totalQuizzes = attempts.length;
    const avgScore = totalQuizzes > 0 
      ? Math.round(attempts.reduce((acc, cur) => acc + ((cur.score / cur.totalQuestions) * 100), 0) / totalQuizzes)
      : 0;
    const unresolvedErrors = notes.filter(n => !n.resolved).length;
    const resolvedErrors = notes.filter(n => n.resolved).length;
    const resolutionRate = (unresolvedErrors + resolvedErrors) > 0
      ? Math.round((resolvedErrors / (unresolvedErrors + resolvedErrors)) * 100)
      : 100;

    return { totalQuizzes, avgScore, unresolvedErrors, resolutionRate };
  }, [attempts, notes]);

  return (
    <div className="space-y-6" id="progress-charts-container">
      
      {/* 1. 성취 요약 스탯 패널 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-summary-panel">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider font-mono">누적 평가 횟수</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <h3 className="text-2xl font-mono font-black text-slate-900">{summary.totalQuizzes}</h3>
            <span className="text-slate-400 text-xs font-bold">회</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider font-mono">전체 평균 정답률</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <h3 className="text-2xl font-mono font-black text-emerald-600">{summary.avgScore}</h3>
            <span className="text-emerald-500 text-xs font-bold">%</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider font-mono">해결해야 할 오답</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <h3 className="text-2xl font-mono font-black text-rose-600">{summary.unresolvedErrors}</h3>
            <span className="text-slate-400 text-xs font-bold">개</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider font-mono">오답 극복 성공률</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <h3 className="text-2xl font-mono font-black text-blue-600">{summary.resolutionRate}</h3>
            <span className="text-blue-500 text-xs font-bold">%</span>
          </div>
        </div>
      </div>

      {/* 2. 그래프 영역 */}
      {attempts.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-10 text-center text-slate-400">
          <BarChart3 className="mx-auto mb-3 text-slate-300" size={32} />
          <h4 className="font-display font-bold text-sm text-slate-600 uppercase tracking-tight">학습 통계 그래프 준비 중</h4>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto mt-1 leading-relaxed font-semibold">
            평가 모드(단원 평가)에 최소 1회 이상 도전하고 정답률 및 시도 횟수가 누적되면 여기에 실시간 맞춤 분석 그래프가 그려집니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 가. 최근 정답률 변화 트렌드 (LineChart) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
              <h4 className="font-display font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <TrendingUp className="text-blue-600" size={16} />
                <span>나의 최근 성취도 변화 추이 (최근 7회)</span>
              </h4>
              <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-bold uppercase font-mono">Real-Time</span>
            </div>
            
            <div className="h-60 w-full font-mono">
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="index" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }}
                      formatter={(value) => [`${value}%`, '정답률']}
                      labelFormatter={(label, payload) => {
                        const item = payload[0]?.payload;
                        return item ? `${item.date} (${item.단원})` : label;
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="나의 점수" 
                      stroke="#2563eb" 
                      strokeWidth={3} 
                      activeDot={{ r: 6 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[11px] text-slate-400 font-bold">데이터를 가공 중입니다.</div>
              )}
            </div>
          </div>

          {/* 나. 단원별 평균 성취도 및 시도 횟수 (BarChart) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
              <h4 className="font-display font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <BarChart3 className="text-emerald-500" size={16} />
                <span>단원별 학습 성취수준 분석</span>
              </h4>
              <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold uppercase font-mono">Mastery Level</span>
            </div>

            <div className="h-60 w-full font-mono">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={lessonStats} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontWeight: 'bold' }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px', border: 'none' }} />
                  <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Bar dataKey="평균 정답률 (%)" fill="#10b981" radius={[4, 4, 0, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 다. 오답 세부 분석 분포도 (PieChart) */}
          {errorDistribution.length > 0 && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between md:col-span-2 max-w-md mx-auto w-full">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2.5">
                <h4 className="font-display font-bold text-slate-800 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <PieIcon className="text-rose-500" size={16} />
                  <span>나의 영역별 오답 발생 분포율</span>
                </h4>
                <span className="text-[9px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded font-bold uppercase font-mono">Weaknesses Distribution</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-1">
                {/* 파이 그래프 */}
                <div className="h-44 w-44 shrink-0 relative font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={errorDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {errorDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {/* 중앙 총 개수 레이블 */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">총 오답 횟수</span>
                    <span className="text-lg font-black text-rose-600">
                      {errorDistribution.reduce((acc, cur) => acc + cur.value, 0)}회
                    </span>
                  </div>
                </div>

                {/* 파이 범례 리스트 */}
                <div className="flex-1 space-y-2 w-full">
                  {errorDistribution.map((entry, index) => {
                    const totalVal = errorDistribution.reduce((acc, cur) => acc + cur.value, 0);
                    const percentage = Math.round((entry.value / totalVal) * 100);
                    
                    return (
                      <div key={index} className="flex items-center justify-between text-xs font-semibold p-2 bg-slate-50 border border-slate-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded shrink-0" style={{ backgroundColor: entry.color }}></span>
                          <span className="text-slate-700">{entry.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                          <span>{entry.value}회</span>
                          <span className="text-slate-400">({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

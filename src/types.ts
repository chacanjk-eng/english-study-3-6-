export interface Student {
  id: string;
  name: string;
  createdAt: any;
  totalPoints: number;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  studentName: string;
  lessonId: string; // "lesson3" | "lesson6"
  score: number;
  totalQuestions: number;
  incorrectAnswers: IncorrectQuestion[];
  createdAt: any;
}

export interface IncorrectQuestion {
  questionId: string;
  type: 'word' | 'phrase' | 'sentence';
  question: string;
  options?: string[];
  correctAnswer: string;
  selectedAnswer: string;
  lessonId: string;
}

export interface IncorrectNote {
  id: string; // studentId + "_" + questionId or generated
  studentId: string;
  lessonId: string;
  type: 'word' | 'phrase' | 'sentence';
  question: string;
  options?: string[];
  correctAnswer: string;
  selectedAnswer: string;
  count: number; // 틀린 횟수
  resolved: boolean; // 해결 여부
  createdAt: any;
  resolvedAt?: any;
}

export interface TeacherFeedback {
  id: string;
  studentId: string;
  feedbackText: string;
  createdAt: any;
}

export interface WordItem {
  id: string;
  word: string;
  meaning: string;
  sentence?: string;
  sentenceMeaning?: string;
}

export interface PhraseItem {
  id: string;
  phrase: string;
  meaning: string;
  sentence?: string;
  sentenceMeaning?: string;
}

export interface SentenceItem {
  id: string;
  sentence: string;
  meaning: string;
  dialoguePartner?: string;
  dialogueResponse?: string;
}

export interface LessonData {
  id: string;
  title: string;
  englishTitle: string;
  words: WordItem[];
  phrases: PhraseItem[];
  sentences: SentenceItem[];
  quizzes: {
    id: string;
    type: 'word' | 'phrase' | 'sentence';
    questionType: 'multiple-choice' | 'drag-order' | 'listen-match';
    question: string;
    englishAudioText?: string; // TTS로 읽어줄 수 있는 문장
    options?: string[];
    answer: string | string[]; // drag-order는 배열이거나 join된 문자열
    imagePlaceholder?: string; // 어울리는 일러스트 키워드
  }[];
}

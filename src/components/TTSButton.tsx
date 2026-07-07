import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface TTSButtonProps {
  text: string;
  className?: string;
  size?: number;
}

export default function TTSButton({ text, className = "", size = 20 }: TTSButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 뒤집기 등의 클릭 이벤트 방지
    
    if ('speechSynthesis' in window) {
      // 진행중인 오디오 취소
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      
      // 목소리 선택 (가능한 경우 더 자연스러운 영어 여성/남성 음성 선택)
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(voice => 
        voice.lang.startsWith('en-US') && voice.name.includes('Google')
      ) || voices.find(voice => voice.lang.startsWith('en'));
      
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      
      utterance.rate = 0.85; // 초등학생 학습자들을 위해 약간 느리게 재생

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    } else {
      alert('이 브라우저는 음성 합성(TTS) 기능을 지원하지 않습니다.');
    }
  };

  return (
    <button
      id={`tts-btn-${text.replace(/\s+/g, '-').toLowerCase()}`}
      onClick={handleSpeak}
      className={`p-2 rounded-full transition-all duration-200 ${
        isPlaying 
          ? 'bg-emerald-100 text-emerald-600 scale-110 shadow-sm' 
          : 'bg-blue-50 text-blue-600 hover:bg-blue-100 active:scale-95'
      } ${className}`}
      title="영어 발음 듣기"
    >
      {isPlaying ? <Volume2 size={size} className="animate-pulse" /> : <Volume2 size={size} />}
    </button>
  );
}

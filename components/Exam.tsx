
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Question, Difficulty, User } from '../types';
import { geminiService } from '../services/geminiService';
import { Volume2, AlertTriangle, ShieldCheck, ChevronRight, Loader2 } from 'lucide-react';

interface ExamProps {
  user: User;
  onComplete: (score: number, questions: Question[], answers: number[]) => void;
  onCancel: () => void;
}

const QUESTIONS_PER_STAGE = 10;

export const Exam: React.FC<ExamProps> = ({ user, onComplete, onCancel }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [violations, setViolations] = useState(0);
  const [warning, setWarning] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const fetchQuestion = useCallback(async (isReplacement = false) => {
    setLoading(true);
    try {
      const q = await geminiService.generateQuestion(
        user.currentLevel,
        user.currentStage,
        user.history
      );
      
      if (isReplacement) {
        setQuestions(prev => {
          const updated = [...prev];
          updated[currentIndex] = q;
          return updated;
        });
      } else {
        setQuestions(prev => [...prev, q]);
      }
    } catch (error) {
      console.error("Failed to fetch question:", error);
    } finally {
      setLoading(false);
    }
  }, [user.currentLevel, user.currentStage, user.history, currentIndex]);

  // Initial load
  useEffect(() => {
    fetchQuestion();
    return () => {
      geminiService.stopSpeech();
    };
  }, []);

  // Anti-cheating listeners
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleViolation("Tab switch detected!");
      }
    };

    const handleBlur = () => {
      handleViolation("Window focus lost!");
    };

    const preventDefault = (e: Event) => e.preventDefault();

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('contextmenu', preventDefault);
    document.addEventListener('copy', preventDefault);
    document.addEventListener('paste', preventDefault);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('contextmenu', preventDefault);
      document.removeEventListener('copy', preventDefault);
      document.removeEventListener('paste', preventDefault);
    };
  }, [currentIndex]);

  const handleViolation = (msg: string) => {
    setViolations(v => {
      const nextV = v + 1;
      setWarning(`${msg} Caution: Repeated violations will replace the current question. (${nextV})`);
      if (nextV % 2 === 0) {
        fetchQuestion(true); // Replace question every 2 violations
      }
      return nextV;
    });
    setTimeout(() => setWarning(null), 5000);
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = async () => {
    geminiService.stopSpeech();
    if (currentIndex < QUESTIONS_PER_STAGE - 1) {
      setCurrentIndex(prev => prev + 1);
      await fetchQuestion();
    } else {
      // Calculate final score
      const correctCount = answers.reduce((acc, ans, idx) => {
        return acc + (ans === questions[idx]?.correctAnswer ? 1 : 0);
      }, 0);
      const percentage = (correctCount / QUESTIONS_PER_STAGE) * 100;
      onComplete(percentage, questions, answers);
    }
  };

  const handleSpeak = async () => {
    if (!questions[currentIndex] || isSpeaking) return;
    setIsSpeaking(true);
    const q = questions[currentIndex];
    const text = `Question: ${q.text}. Options are: ${q.options.join(", ")}`;
    await geminiService.speak(text);
    setIsSpeaking(false);
  };

  if (loading && questions.length <= currentIndex) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Preparing Question {currentIndex + 1}...</p>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {user.currentLevel} - Stage {user.currentStage}
          </h2>
          <p className="text-lg font-bold text-gray-800">Question {currentIndex + 1} of {QUESTIONS_PER_STAGE}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-sm font-medium border border-amber-100">
            <ShieldCheck className="w-4 h-4 mr-1" />
            Anti-Cheat Active
          </div>
          <button 
            onClick={handleSpeak}
            className={`p-2 rounded-full transition-all flex items-center gap-2 ${
              isSpeaking 
              ? 'bg-indigo-600 text-white animate-pulse' 
              : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 shadow-sm'
            }`}
            title="Read question and options"
          >
            {isSpeaking ? <Loader2 className="w-6 h-6 animate-spin" /> : <Volume2 className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8 overflow-hidden">
        <div 
          className="bg-indigo-600 h-2 transition-all duration-500" 
          style={{ width: `${((currentIndex + 1) / QUESTIONS_PER_STAGE) * 100}%` }}
        ></div>
      </div>

      {/* Warning Toast */}
      {warning && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-red-500 text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-2 border-2 border-white/20">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-bold">{warning}</span>
          </div>
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 transition-all duration-300">
        <div className="p-8">
          <p 
            onClick={handleSpeak}
            className="text-xl text-gray-800 font-medium leading-relaxed mb-8 cursor-pointer hover:text-indigo-600 transition-colors flex items-start gap-4 group"
            title="Click text to read aloud"
          >
            <span className="flex-1">{currentQ?.text}</span>
            <Volume2 className="w-5 h-5 text-gray-300 group-hover:text-indigo-400 transition-colors mt-1 flex-shrink-0" />
          </p>

          <div className="space-y-4">
            {currentQ?.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 group ${
                  answers[currentIndex] === idx
                    ? 'border-indigo-600 bg-indigo-50 ring-4 ring-indigo-50'
                    : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'
                }`}
              >
                <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  answers[currentIndex] === idx 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-100 text-gray-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className={`text-lg ${answers[currentIndex] === idx ? 'text-indigo-900 font-semibold' : 'text-gray-700'}`}>
                  {option}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <button
            onClick={onCancel}
            className="text-gray-500 font-semibold hover:text-gray-700 transition-colors"
          >
            Quit Exam
          </button>
          <button
            onClick={handleNext}
            disabled={answers[currentIndex] === undefined || loading}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 active:scale-95"
          >
            {currentIndex === QUESTIONS_PER_STAGE - 1 ? 'Submit Exam' : 'Next Question'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

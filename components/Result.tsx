
import React, { useEffect, useRef } from 'react';
import { User, Question, Difficulty } from '../types';
import { Award, CheckCircle2, XCircle, Download, RotateCcw, Home, Sparkles } from 'lucide-react';

interface ResultProps {
  user: User;
  score: number;
  questions: Question[];
  answers: number[];
  onRestart: () => void;
  onHome: () => void;
}

export const Result: React.FC<ResultProps> = ({ user, score, questions, answers, onRestart, onHome }) => {
  const isPassed = score >= 80;
  const isPerfect = score === 100;

  useEffect(() => {
    if (isPerfect) {
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);

        const particleCount = 50 * (timeLeft / duration);
        (window as any).confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        (window as any).confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [isPerfect]);

  const getFeedback = () => {
    if (score === 100) return { emoji: "🔥", msg: "Exceptional! Level Mastery Achieved!", quote: "Excellence is not a skill, it is an attitude." };
    if (score >= 80) return { emoji: "🏆", msg: "Brilliant Work! You've Passed!", quote: "Success is the sum of small efforts repeated daily." };
    if (score >= 50) return { emoji: "👍", msg: "Good Effort, but focus more!", quote: "Mistakes are proof that you are trying." };
    return { emoji: "💡", msg: "Keep Practicing! Don't Give Up.", quote: "The only limit to our realization of tomorrow will be our doubts of today." };
  };

  const feedback = getFeedback();

  const downloadCertificate = () => {
    const { jsPDF } = (window as any).jspdf;
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Simple Certificate Design
    doc.setFillColor(245, 247, 250);
    doc.rect(0, 0, 297, 210, 'F');
    
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(5);
    doc.rect(10, 10, 277, 190);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.setTextColor(31, 41, 55);
    doc.text("CERTIFICATE OF ACHIEVEMENT", 148.5, 60, { align: "center" });

    doc.setFontSize(18);
    doc.setFont("helvetica", "normal");
    doc.text("This is to certify that", 148.5, 85, { align: "center" });

    doc.setFontSize(32);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(79, 70, 229);
    doc.text(`${user.firstName} ${user.lastName}`, 148.5, 110, { align: "center" });

    doc.setFontSize(18);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(31, 41, 55);
    doc.text(`has successfully completed the ${user.currentLevel} - Stage ${user.currentStage}`, 148.5, 130, { align: "center" });
    doc.text(`Aptitude Assessment with a score of ${score}%`, 148.5, 145, { align: "center" });

    doc.setFontSize(12);
    doc.text(`Issued on: ${new Date().toLocaleDateString()}`, 148.5, 175, { align: "center" });

    doc.save(`AptiGenius_Certificate_${user.firstName}.pdf`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Summary Section */}
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 mb-8 transform transition-all duration-500 hover:scale-[1.01]">
        <div className={`p-10 text-center text-white ${isPassed ? 'bg-gradient-to-br from-indigo-600 to-purple-700' : 'bg-gradient-to-br from-slate-700 to-slate-900'}`}>
          <div className="mb-6 flex justify-center">
            <span className="text-8xl">{feedback.emoji}</span>
          </div>
          <h1 className="text-4xl font-black mb-2">{feedback.msg}</h1>
          <p className="text-indigo-100 text-lg italic mb-8 opacity-90">"{feedback.quote}"</p>
          
          <div className="flex justify-center items-center gap-12">
            <div className="text-center">
              <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest mb-1">Your Score</p>
              <p className="text-6xl font-black">{score}%</p>
            </div>
            <div className="w-px h-16 bg-white/20"></div>
            <div className="text-center">
              <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest mb-1">Status</p>
              <p className="text-3xl font-black">{isPassed ? 'PASSED ✅' : 'FAILED ❌'}</p>
            </div>
          </div>
        </div>

        <div className="p-8 bg-gray-50 flex flex-wrap justify-center gap-4">
          <button 
            onClick={onHome}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-100 transition-all"
          >
            <Home className="w-5 h-5" /> Dashboard
          </button>
          {!isPassed && (
            <button 
              onClick={onRestart}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
            >
              <RotateCcw className="w-5 h-5" /> Retake Test
            </button>
          )}
          {isPassed && (
            <button 
              onClick={downloadCertificate}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg"
            >
              <Download className="w-5 h-5" /> Download Certificate
            </button>
          )}
        </div>
      </div>

      {/* Analysis Section */}
      <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
        <Sparkles className="text-amber-500" /> Detailed Explanation
      </h2>
      <div className="space-y-6">
        {questions.map((q, idx) => {
          const isCorrect = answers[idx] === q.correctAnswer;
          return (
            <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-gray-100 text-gray-600 text-xs font-black px-3 py-1 rounded-full">QUESTION {idx + 1}</span>
                  {isCorrect ? (
                    <span className="flex items-center text-emerald-600 font-bold gap-1"><CheckCircle2 className="w-5 h-5" /> Correct</span>
                  ) : (
                    <span className="flex items-center text-rose-600 font-bold gap-1"><XCircle className="w-5 h-5" /> Incorrect</span>
                  )}
                </div>
                <p className="text-gray-800 font-semibold mb-4 text-lg">{q.text}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className={`p-4 rounded-xl text-sm font-medium border ${
                      optIdx === q.correctAnswer ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                      optIdx === answers[idx] ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-gray-50 border-gray-100 text-gray-500'
                    }`}>
                      <span className="font-black mr-2">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                    </div>
                  ))}
                </div>

                <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                  <p className="text-indigo-900 font-black text-sm uppercase mb-2 tracking-widest flex items-center gap-2">
                    <Award className="w-4 h-4" /> Why this is correct:
                  </p>
                  <p className="text-indigo-800 text-sm leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

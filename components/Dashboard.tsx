
import React from 'react';
import { User, Difficulty } from '../types';
import { Trophy, ChevronRight, Lock, CheckCircle, Zap } from 'lucide-react';

interface DashboardProps {
  user: User;
  onStartExam: (difficulty: Difficulty, stage: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onStartExam }) => {
  const levels = [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.HARD];
  
  const isLevelUnlocked = (level: Difficulty) => {
    if (level === Difficulty.EASY) return true;
    const prevLevelIndex = levels.indexOf(level) - 1;
    const prevLevel = levels[prevLevelIndex];
    // Rule: Must score 100% on any stage of prev level or pass all stages with 80%
    // Cast to number[] to fix comparison operator errors on 'unknown' types
    const prevLevelScores = Object.values(user.progress[prevLevel]) as number[];
    const allPassed = prevLevelScores.length === 3 && prevLevelScores.every(s => s >= 80);
    const perfectScore = prevLevelScores.some(s => s === 100);
    return allPassed || perfectScore;
  };

  const isStageUnlocked = (level: Difficulty, stage: number) => {
    if (!isLevelUnlocked(level)) return false;
    if (stage === 1) return true;
    const prevStageScore = user.progress[level][stage - 1];
    return prevStageScore !== undefined && prevStageScore >= 80;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2">Welcome back, {user.firstName}! 👋</h1>
          <p className="text-gray-500 font-medium">Your current expertise level is <span className="text-indigo-600 font-bold">{user.currentLevel}</span>.</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-xl text-amber-600">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Total Passed</p>
            <p className="text-2xl font-black text-gray-900">
              {Object.values(user.progress).flatMap(lvl => Object.values(lvl) as number[]).filter(s => s >= 80).length} Stages
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {levels.map((level) => {
          const unlocked = isLevelUnlocked(level);
          return (
            <div key={level} className={`relative rounded-3xl overflow-hidden transition-all duration-300 ${unlocked ? 'bg-white shadow-xl hover:translate-y-[-4px]' : 'bg-gray-100 cursor-not-allowed opacity-60'}`}>
              <div className={`h-24 p-6 flex items-center justify-between ${
                level === Difficulty.EASY ? 'bg-emerald-500' :
                level === Difficulty.MEDIUM ? 'bg-indigo-600' : 'bg-slate-900'
              }`}>
                <h3 className="text-2xl font-black text-white">{level}</h3>
                {!unlocked && <Lock className="text-white/50 w-8 h-8" />}
                {unlocked && <Zap className="text-white/80 w-8 h-8 animate-pulse" />}
              </div>
              
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((stage) => {
                  const stageUnlocked = isStageUnlocked(level, stage);
                  const score = user.progress[level][stage];
                  const passed = score !== undefined && score >= 80;

                  return (
                    <div 
                      key={stage}
                      className={`p-4 rounded-2xl border-2 transition-all ${
                        stageUnlocked 
                        ? 'border-gray-100 hover:border-indigo-200 bg-gray-50/50' 
                        : 'border-transparent bg-gray-100/30'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className={`text-sm font-black uppercase tracking-widest ${stageUnlocked ? 'text-gray-500' : 'text-gray-400'}`}>
                          Stage {stage}
                        </span>
                        {passed && <CheckCircle className="text-emerald-500 w-5 h-5" />}
                      </div>
                      
                      <div className="flex justify-between items-end">
                        <div>
                          {score !== undefined ? (
                            <p className="text-2xl font-black text-gray-800">{score}%</p>
                          ) : (
                            <p className="text-lg font-bold text-gray-400">{stageUnlocked ? 'Not Started' : 'Locked'}</p>
                          )}
                        </div>
                        <button
                          disabled={!stageUnlocked}
                          onClick={() => onStartExam(level, stage)}
                          className={`flex items-center gap-1 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                            stageUnlocked 
                            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md active:scale-95' 
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {score !== undefined ? 'Retake' : 'Start'} <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-16 bg-gradient-to-r from-indigo-900 to-purple-900 rounded-3xl p-12 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-black mb-4">Progression Rules 🎓</h2>
          <ul className="space-y-3 text-indigo-100 font-medium opacity-90">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full"></span> Score 80% or higher to pass a stage.
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full"></span> All 3 stages passed unlocks the next difficulty level.
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-400 rounded-full"></span> Scoring 100% on any stage clears the level immediately!
            </li>
          </ul>
        </div>
        <div className="absolute top-[-20px] right-[-20px] opacity-10">
          <Trophy size={300} />
        </div>
      </div>
    </div>
  );
};

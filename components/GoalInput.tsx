import React, { useState } from 'react';
import { PlanDuration } from '../types';
import { Loader2, ArrowRight, Target, Calendar } from 'lucide-react';

interface GoalInputProps {
  onGenerate: (goal: string, duration: PlanDuration) => void;
  isLoading: boolean;
}

const GoalInput: React.FC<GoalInputProps> = ({ onGenerate, isLoading }) => {
  const [goal, setGoal] = useState('');
  const [duration, setDuration] = useState<PlanDuration>(7);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.trim().length > 0) {
      onGenerate(goal, duration);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 w-full max-w-lg mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-slate-800 tracking-tight mb-2">Stepstone AI</h1>
        <p className="text-slate-500 text-lg">一日一歩ずつ、すすめるように。</p>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-2">
            <label htmlFor="goal" className="block text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Target className="w-4 h-4 text-indigo-600" />
              目標は何ですか？
            </label>
            <textarea
              id="goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={100}
              placeholder="例：フリーランスのデザイン事業を立ち上げる"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-slate-800 placeholder-slate-400"
              rows={3}
              required
            />
            <div className="text-right text-xs text-slate-400">
              {goal.length}/100
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              期間
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[3, 7, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d as PlanDuration)}
                  className={`py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                    duration === d
                      ? 'bg-indigo-600 text-white shadow-md transform scale-105'
                      : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {d} 日間
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !goal.trim()}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold text-lg shadow-lg hover:shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                計画を作成中...
              </>
            ) : (
              <>
                計画を作成 <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>

      <p className="mt-8 text-xs text-slate-400 text-center">
        データは端末に保存されます。ログインは不要です。
      </p>
    </div>
  );
};

export default GoalInput;
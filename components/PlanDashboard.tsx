import React, { useState, useEffect } from 'react';
import { Plan, Task } from '../types';
import { CheckCircle2, AlertCircle, Clock, RotateCcw, ChevronDown, ChevronUp, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface PlanDashboardProps {
  plan: Plan;
  onCompleteTask: () => void;
  onFailTask: (reason: string) => void;
  onReset: () => void;
  isLoading: boolean;
}

const PlanDashboard: React.FC<PlanDashboardProps> = ({ plan, onCompleteTask, onFailTask, onReset, isLoading }) => {
  const [showHistory, setShowHistory] = useState(false);
  const [isFailing, setIsFailing] = useState(false);
  const [failureReason, setFailureReason] = useState('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  
  // 表示するタスクのインデックス（デフォルトは現在の進行中のタスク）
  const [viewIndex, setViewIndex] = useState(plan.currentDayIndex);

  // プランが更新されたら（タスク完了時など）、表示を最新のタスクに戻す
  useEffect(() => {
    setViewIndex(plan.currentDayIndex);
  }, [plan.currentDayIndex, plan.tasks.length]);

  const displayedTask = plan.tasks[viewIndex];
  const isViewingCurrent = viewIndex === plan.currentDayIndex;
  const isPlanCompleted = plan.currentDayIndex >= plan.tasks.length;
  
  // Stats
  const completedCount = plan.tasks.filter(t => t.status === 'completed').length;
  const progressPercentage = Math.round((completedCount / plan.duration) * 100);

  const handleFailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (failureReason.trim()) {
      onFailTask(failureReason);
      setFailureReason('');
      setIsFailing(false);
    }
  };

  const chartData = [
    { name: '完了', value: completedCount },
    { name: '残り', value: plan.duration - completedCount }
  ];
  const COLORS = ['#4f46e5', '#e2e8f0'];

  if (isPlanCompleted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
        <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <Trophy className="w-12 h-12 text-yellow-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">目標達成！</h2>
        <p className="text-slate-600 mb-8 max-w-md">
          {plan.duration}日間の「{plan.goal}」への旅を完了しました。素晴らしい成果です。
        </p>
        <button
          onClick={onReset}
          className="px-8 py-3 bg-indigo-600 text-white rounded-full font-medium shadow-lg hover:bg-indigo-700 transition-colors"
        >
          新しい目標を設定する
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <header className="flex justify-between items-center mb-6 gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">現在の目標</h2>
          {/* 文字が見切れないように truncate などを削除し、break-words を適用 */}
          <h1 className="text-xl font-bold text-slate-900 break-words leading-tight">{plan.goal}</h1>
        </div>
        <div className="w-12 h-12 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        innerRadius={15}
                        outerRadius={24}
                        paddingAngle={0}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                    >
                        {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 rounded-full h-2 mb-8">
        <div 
          className="bg-indigo-600 h-2 rounded-full transition-all duration-1000 ease-out" 
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Task Card */}
      {!isFailing ? (
        <div className="bg-white rounded-2xl shadow-xl border border-indigo-50 overflow-hidden relative mb-8">
          <div className="bg-indigo-600 px-4 py-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2 md:gap-4">
                <button 
                  onClick={() => setViewIndex(Math.max(0, viewIndex - 1))}
                  disabled={viewIndex === 0}
                  className="p-1 hover:bg-indigo-500 rounded transition-colors disabled:opacity-30"
                  aria-label="前のタスク"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="font-bold tracking-wide text-lg whitespace-nowrap">DAY {displayedTask.day}</span>
                <button 
                  onClick={() => setViewIndex(Math.min(plan.tasks.length - 1, viewIndex + 1))}
                  disabled={viewIndex === plan.tasks.length - 1}
                  className="p-1 hover:bg-indigo-500 rounded transition-colors disabled:opacity-30"
                  aria-label="次のタスク"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
            </div>
            <span className="text-indigo-100 text-sm flex items-center gap-1 ml-2">
              <Clock className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{displayedTask.timeEstimate}</span>
            </span>
          </div>
          
          <div className="p-6 md:p-8">
            <h3 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4 leading-tight">
              {displayedTask.title}
            </h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">このタスクの目的</h4>
                <p className="text-slate-600 leading-relaxed">{displayedTask.purpose}</p>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> 完了の定義
                </h4>
                <p className="text-slate-800 font-medium">{displayedTask.definitionOfDone}</p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-100 sticky bottom-0 z-10">
             {isViewingCurrent ? (
                <div className="flex gap-3">
                    <button 
                        onClick={() => setIsFailing(true)}
                        disabled={isLoading}
                        className="flex-1 py-3 px-4 rounded-xl border-2 border-slate-200 text-slate-500 font-semibold hover:bg-slate-100 hover:text-slate-700 transition-colors disabled:opacity-50"
                    >
                    行き詰まった
                    </button>
                    <button 
                        onClick={onCompleteTask}
                        disabled={isLoading}
                        className="flex-[2] py-3 px-4 rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        完了にする <CheckCircle2 className="w-5 h-5" />
                    </button>
                </div>
             ) : (
                <div className="text-center py-2 text-slate-500 font-medium text-sm flex items-center justify-center gap-2">
                    {viewIndex < plan.currentDayIndex ? (
                        <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> 完了済み</span>
                    ) : (
                        <span className="text-slate-400">これからのタスク</span>
                    )}
                    {viewIndex !== plan.currentDayIndex && (
                        <button 
                            onClick={() => setViewIndex(plan.currentDayIndex)}
                            className="ml-4 text-indigo-600 underline text-xs hover:text-indigo-800"
                        >
                            今日に戻る
                        </button>
                    )}
                </div>
             )}
          </div>
        </div>
      ) : (
        /* Failure/Replan Mode */
        <div className="bg-white rounded-2xl shadow-xl border-2 border-red-100 overflow-hidden mb-8 animate-in fade-in zoom-in-95 duration-200">
           <div className="bg-red-50 px-6 py-4 flex justify-between items-center text-red-800 border-b border-red-100">
            <span className="font-bold flex items-center gap-2"><AlertCircle className="w-5 h-5"/> 壁にぶつかりましたか？</span>
            <button onClick={() => setIsFailing(false)} className="text-sm underline hover:text-red-950">キャンセル</button>
          </div>
          <form onSubmit={handleFailSubmit} className="p-6">
            <p className="text-slate-600 mb-4">心配いりません。つまずくこともプロセスの一部です。状況を教えてください。計画を調整します。</p>
            <textarea
              value={failureReason}
              onChange={(e) => setFailureReason(e.target.value)}
              placeholder="例：時間が足りなかった、ソフトがなくて進めなかった、難しすぎた..."
              className="w-full p-4 rounded-lg border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 mb-4 resize-none"
              rows={3}
              autoFocus
            />
            <button 
              type="submit"
              disabled={isLoading || !failureReason.trim()}
              className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100 disabled:opacity-50"
            >
              {isLoading ? '計画を再計算中...' : '計画を修正する'}
            </button>
          </form>
        </div>
      )}

      {/* History Toggle */}
      <button 
        onClick={() => setShowHistory(!showHistory)}
        className="w-full flex items-center justify-center gap-2 text-slate-400 text-sm font-medium hover:text-indigo-600 transition-colors mb-4"
      >
        {showHistory ? '計画の詳細を隠す' : '計画全体を表示'} 
        {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {/* Task List (History & Future) */}
      {showHistory && (
        <div className="space-y-3 pl-4 border-l-2 border-slate-200">
          {plan.tasks.map((task, idx) => (
            <button 
                key={idx} 
                onClick={() => setViewIndex(idx)}
                className={`w-full text-left relative pl-6 py-1 group transition-colors hover:bg-slate-50 rounded-r-lg ${idx === viewIndex ? 'bg-indigo-50' : ''}`}
            >
              <div className={`absolute -left-[29px] top-2 w-5 h-5 rounded-full border-2 flex items-center justify-center bg-white ${
                task.status === 'completed' ? 'border-green-500 text-green-500' : 
                idx === plan.currentDayIndex ? 'border-indigo-600 text-indigo-600' : 'border-slate-300'
              }`}>
                {task.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                {idx === plan.currentDayIndex && task.status !== 'completed' && <div className="w-2 h-2 bg-indigo-600 rounded-full" />}
              </div>
              <div className="text-sm font-semibold text-slate-500 mb-1">
                {task.day}日目
                {idx === viewIndex && <span className="ml-2 text-indigo-600 text-xs px-2 py-0.5 bg-indigo-100 rounded-full">表示中</span>}
              </div>
              <div className={`font-medium ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                {task.title}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Footer / Reset */}
      <div className="mt-12 pt-8 border-t border-slate-200 flex justify-center">
        {!showConfirmReset ? (
            <button 
                onClick={() => setShowConfirmReset(true)}
                className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
            >
                <RotateCcw className="w-3 h-3" /> データをリセット
            </button>
        ) : (
            <div className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                <span className="text-xs text-red-600 font-semibold">本当によろしいですか？</span>
                <button 
                    onClick={onReset} 
                    className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-md font-medium hover:bg-red-200"
                >
                    はい、リセット
                </button>
                <button 
                    onClick={() => setShowConfirmReset(false)} 
                    className="text-xs text-slate-500 hover:text-slate-700"
                >
                    キャンセル
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default PlanDashboard;
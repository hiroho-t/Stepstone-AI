import React, { useState, useEffect } from 'react';
import { Plan, PlanDuration, UserState, Task } from './types';
import * as StorageService from './services/storageService';
import * as GeminiService from './services/geminiService';
import GoalInput from './components/GoalInput';
import PlanDashboard from './components/PlanDashboard';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  const [state, setState] = useState<UserState>({
    currentPlan: null,
    loading: true,
    error: null,
  });

  // Load from storage on mount
  useEffect(() => {
    const savedPlan = StorageService.getPlan();
    setState(prev => ({
      ...prev,
      currentPlan: savedPlan,
      loading: false
    }));
  }, []);

  // Save to storage whenever plan changes
  useEffect(() => {
    if (state.currentPlan) {
      StorageService.savePlan(state.currentPlan);
    } else if (!state.loading) {
      StorageService.clearPlan();
    }
  }, [state.currentPlan, state.loading]);

  const handleGeneratePlan = async (goal: string, duration: PlanDuration) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const taskPayload = await GeminiService.generatePlanFromGoal(goal, duration);
      
      const tasks: Task[] = taskPayload.map((t, index) => ({
        ...t,
        day: index + 1,
        status: 'pending'
      }));

      const newPlan: Plan = {
        id: uuidv4(),
        goal,
        duration,
        createdAt: new Date().toISOString(),
        tasks,
        currentDayIndex: 0
      };

      setState(prev => ({ ...prev, currentPlan: newPlan, loading: false }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: "計画の作成に失敗しました。もう一度お試しください。" 
      }));
    }
  };

  const handleCompleteTask = () => {
    if (!state.currentPlan) return;

    const newPlan = { ...state.currentPlan };
    const currentIndex = newPlan.currentDayIndex;
    
    // Mark current completed
    newPlan.tasks[currentIndex] = {
      ...newPlan.tasks[currentIndex],
      status: 'completed',
      completedAt: new Date().toISOString()
    };

    // Advance day
    newPlan.currentDayIndex += 1;

    setState(prev => ({ ...prev, currentPlan: newPlan }));
  };

  const handleFailTask = async (reason: string) => {
    if (!state.currentPlan) return;

    setState(prev => ({ ...prev, loading: true }));

    const plan = state.currentPlan;
    const currentIndex = plan.currentDayIndex;
    const currentTask = plan.tasks[currentIndex];
    
    // Mark current as failed locally (optional, or just we move on)
    // Actually, in re-planning, we usually replace the *remaining* tasks.
    // Let's treat the current day as the one needing replacement.

    const remainingCount = plan.tasks.length - currentIndex;

    if (remainingCount <= 0) {
        setState(prev => ({ ...prev, loading: false }));
        return;
    }

    try {
      const newTasksPayload = await GeminiService.replanRemainingDays(
        plan.goal,
        currentIndex,
        currentTask,
        reason,
        remainingCount
      );

      const newPlan = { ...plan };
      
      // Update the current failed task with the first of the new tasks, and replace the rest
      newTasksPayload.forEach((newTaskData, i) => {
        const targetIndex = currentIndex + i;
        if (targetIndex < newPlan.tasks.length) {
            newPlan.tasks[targetIndex] = {
                ...newTaskData,
                day: targetIndex + 1, // Keep day numbers consistent
                status: 'pending'
            };
        }
      });

      // We do NOT advance the index, because the user essentially restarts/fixes Today.
      // But visually we want to show they have a new task for today.

      setState(prev => ({ ...prev, currentPlan: newPlan, loading: false }));

    } catch (error) {
       console.error(error);
       setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: "計画の再計算に失敗しました。" 
      }));
    }
  };

  const handleReset = () => {
    StorageService.clearPlan();
    setState({ currentPlan: null, loading: false, error: null });
  };

  if (state.loading && !state.currentPlan) {
    // Initial loading or generating
    return (
      <div className="flex items-center justify-center min-h-screen text-indigo-600">
        <div className="animate-pulse flex flex-col items-center gap-4">
             {/* Simple Logo Placeholder */}
            <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg"></div>
            </div>
            <p className="font-medium text-slate-500">考え中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-800">
      {!state.currentPlan ? (
        <GoalInput onGenerate={handleGeneratePlan} isLoading={state.loading} />
      ) : (
        <PlanDashboard 
          plan={state.currentPlan}
          onCompleteTask={handleCompleteTask}
          onFailTask={handleFailTask}
          onReset={handleReset}
          isLoading={state.loading}
        />
      )}
      {state.error && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-100 text-red-800 px-4 py-3 rounded-lg shadow-lg border border-red-200 text-sm font-medium z-50">
          {state.error}
          <button 
             onClick={() => setState(s => ({...s, error: null}))}
             className="ml-3 hover:text-red-950 font-bold"
          >✕</button>
        </div>
      )}
    </div>
  );
};

export default App;
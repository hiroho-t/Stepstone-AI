export type PlanDuration = 3 | 7 | 30;

export interface Task {
  day: number;
  title: string;
  purpose: string;
  timeEstimate: string;
  definitionOfDone: string;
  status: 'pending' | 'completed' | 'failed';
  completedAt?: string;
  failureReason?: string;
}

export interface Plan {
  id: string;
  goal: string;
  duration: PlanDuration;
  createdAt: string;
  tasks: Task[];
  currentDayIndex: number; // 0-based index tracking progress
}

export interface UserState {
  currentPlan: Plan | null;
  loading: boolean;
  error: string | null;
}
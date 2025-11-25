import { Plan } from '../types';

const STORAGE_KEY = 'stepstone_ai_plan_v1';

export const savePlan = (plan: Plan): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch (e) {
    console.error("Failed to save plan", e);
  }
};

export const getPlan = (): Plan | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error("Failed to load plan", e);
    return null;
  }
};

export const clearPlan = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear plan", e);
  }
};
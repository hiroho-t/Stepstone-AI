import { GoogleGenAI, Type } from "@google/genai";
import { PlanDuration, Task } from "../types";

// Ensure API Key is available
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const taskSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title for the daily task." },
    purpose: { type: Type.STRING, description: "Why this task is important for the goal." },
    timeEstimate: { type: Type.STRING, description: "Estimated time (e.g., '30 mins')." },
    definitionOfDone: { type: Type.STRING, description: "Concrete criteria to know when the task is finished." },
  },
  required: ["title", "purpose", "timeEstimate", "definitionOfDone"],
};

export const generatePlanFromGoal = async (goal: string, duration: PlanDuration): Promise<Omit<Task, 'day' | 'status'>[]> => {
  try {
    const model = "gemini-2.5-flash";
    const prompt = `
      You are an expert productivity coach. 
      The user has a goal: "${goal}".
      Create a step-by-step action plan spanning exactly ${duration} days.
      The philosophy is "1 task per day". Each task must be a concrete, actionable step.
      Day 1 should be an easy "quick win" to build momentum.
      
      IMPORTANT: The output must be in Japanese.
      Return a JSON array of task objects.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: taskSchema,
        },
      },
    });

    const jsonStr = response.text;
    if (!jsonStr) throw new Error("No response from AI");
    
    const tasks = JSON.parse(jsonStr);
    return tasks;

  } catch (error) {
    console.error("Error generating plan:", error);
    throw error;
  }
};

export const replanRemainingDays = async (
  goal: string,
  failedTaskIndex: number,
  failedTask: Task,
  reason: string,
  remainingDaysCount: number
): Promise<Omit<Task, 'day' | 'status'>[]> => {
  try {
    const model = "gemini-2.5-flash"; // Using flash for speed, logic is simple enough
    const prompt = `
      The user has a goal: "${goal}".
      They failed on Day ${failedTask.day} (Task: "${failedTask.title}").
      Reason for failure: "${reason}".
      
      Please generate a NEW plan for the remaining ${remainingDaysCount} days.
      The first task of this new plan should address the bottleneck or adjust the difficulty to get them back on track immediately.
      
      IMPORTANT: The output must be in Japanese.
      Return exactly ${remainingDaysCount} tasks.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: taskSchema,
        },
      },
    });

    const jsonStr = response.text;
    if (!jsonStr) throw new Error("No response from AI");
    
    const tasks = JSON.parse(jsonStr);
    return tasks;

  } catch (error) {
    console.error("Error replanning:", error);
    throw error;
  }
};
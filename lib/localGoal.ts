import * as SecureStore from 'expo-secure-store';

const KEY = 'novideo_last_goal_v1';

export type LocalGoal = {
  start_date: string; // ISO date string (YYYY-MM-DD or ISO)
  challenge_days: number;
};

export async function saveLocalGoal(goal: LocalGoal) {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(goal));
  } catch {}
}

export async function loadLocalGoal(): Promise<LocalGoal | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isLocalGoalActive(goal: LocalGoal): boolean {
  const start = new Date(goal.start_date || Date.now());
  const end = new Date(start);
  end.setDate(end.getDate() + (goal.challenge_days || 0));
  return new Date() < end;
}




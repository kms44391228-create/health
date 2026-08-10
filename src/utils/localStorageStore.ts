import { UserProfile, DailyLog, SystemUser, FoodPreset, AdminStats, MealItem } from '../types';
import { INITIAL_USER_PROFILE, MOCK_DAILY_LOGS, FOOD_PRESETS } from '../data/foodPresets';

const STORAGE_KEYS = {
  PROFILE: 'fit_dieter_profile',
  DAILY_LOGS: 'fit_dieter_logs',
  FOOD_PRESETS: 'fit_dieter_presets',
  SYSTEM_USERS: 'fit_dieter_users',
  AI_SCANS_COUNT: 'fit_dieter_ai_scans',
};

// INITIAL MOCK DATA
const INITIAL_SYSTEM_USERS: SystemUser[] = [
  { id: 'usr_1', name: '김지민', gender: 'female', currentWeightKg: 58.2, targetWeightKg: 52.0, startWeightKg: 64.0, joinedDate: '2026-07-10', lastActive: '오늘', loggedMealsCount: 84, totalLossKg: 5.8, status: 'active' },
  { id: 'usr_2', name: '박민수 (현재 사용자)', gender: 'male', currentWeightKg: 78.5, targetWeightKg: 68.0, startWeightKg: 82.0, joinedDate: '2026-07-25', lastActive: '방금 전', loggedMealsCount: 42, totalLossKg: 3.5, status: 'active' },
  { id: 'usr_3', name: '이수현', gender: 'female', currentWeightKg: 50.0, targetWeightKg: 50.0, startWeightKg: 57.0, joinedDate: '2026-06-01', lastActive: '3일 전', loggedMealsCount: 120, totalLossKg: 7.0, status: 'goal_reached' },
  { id: 'usr_4', name: '정우진', gender: 'male', currentWeightKg: 88.0, targetWeightKg: 75.0, startWeightKg: 91.5, joinedDate: '2026-08-01', lastActive: '어제', loggedMealsCount: 18, totalLossKg: 3.5, status: 'active' },
  { id: 'usr_5', name: '최유리', gender: 'female', currentWeightKg: 62.0, targetWeightKg: 55.0, startWeightKg: 63.5, joinedDate: '2026-07-18', lastActive: '1주일 전', loggedMealsCount: 22, totalLossKg: 1.5, status: 'paused' },
];

// USER PROFILE
export function getStoredProfile(): UserProfile {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading profile from localStorage', e);
  }
  return INITIAL_USER_PROFILE;
}

export function saveStoredProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving profile to localStorage', e);
  }
}

// DAILY LOGS
export function getStoredDailyLogs(): DailyLog[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading logs from localStorage', e);
  }
  return MOCK_DAILY_LOGS;
}

export function saveStoredDailyLogs(logs: DailyLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving logs to localStorage', e);
  }
}

// FOOD PRESETS
export function getStoredFoodPresets(): FoodPreset[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FOOD_PRESETS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading food presets from localStorage', e);
  }
  return FOOD_PRESETS;
}

export function addStoredFoodPreset(preset: Omit<FoodPreset, 'id'>): FoodPreset {
  const current = getStoredFoodPresets();
  const newPreset: FoodPreset = {
    ...preset,
    id: 'food_' + Date.now(),
  };
  const updated = [...current, newPreset];
  localStorage.setItem(STORAGE_KEYS.FOOD_PRESETS, JSON.stringify(updated));
  return newPreset;
}

export function deleteStoredFoodPreset(presetId: string): void {
  const current = getStoredFoodPresets();
  const updated = current.filter((p) => p.id !== presetId);
  localStorage.setItem(STORAGE_KEYS.FOOD_PRESETS, JSON.stringify(updated));
}

// SYSTEM USERS (ADMIN)
export function getStoredSystemUsers(): SystemUser[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SYSTEM_USERS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error reading system users from localStorage', e);
  }
  return INITIAL_SYSTEM_USERS;
}

export function updateStoredUserStatus(userId: string, newStatus: 'active' | 'paused' | 'goal_reached'): SystemUser[] {
  const users = getStoredSystemUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, status: newStatus } : u));
  localStorage.setItem(STORAGE_KEYS.SYSTEM_USERS, JSON.stringify(updated));
  return updated;
}

// AI SCANS COUNTER
export function getStoredAiScansCount(): number {
  try {
    const count = localStorage.getItem(STORAGE_KEYS.AI_SCANS_COUNT);
    if (count) return parseInt(count, 10);
  } catch (e) {
    console.error('Error reading AI scans count', e);
  }
  return 32;
}

export function incrementStoredAiScansCount(): number {
  const newCount = getStoredAiScansCount() + 1;
  localStorage.setItem(STORAGE_KEYS.AI_SCANS_COUNT, newCount.toString());
  return newCount;
}

// ADMIN STATS CALCULATION FROM LOCALSTORAGE
export function getStoredAdminStats(): AdminStats {
  const users = getStoredSystemUsers();
  const presets = getStoredFoodPresets();
  const logs = getStoredDailyLogs();
  const aiScans = getStoredAiScansCount();

  const totalMealsLogged = logs.reduce((sum, l) => sum + l.meals.length, 0) + 120;
  const totalWeightLossKg = Number(users.reduce((sum, u) => sum + u.totalLossKg, 0).toFixed(1));

  return {
    totalUsers: users.length,
    activeToday: 3,
    totalMealsLogged,
    totalWeightLossKg,
    avgCaloriesDeficit: 540,
    aiScansCount: aiScans,
    foodPresetsCount: presets.length,
    systemStatus: 'healthy',
  };
}

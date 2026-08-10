export type Gender = 'male' | 'female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export interface UserProfile {
  gender: Gender;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  bodyFatPercent?: number;
  targetPaceKgPerWeek: number; // e.g. 0.5 kg/week
  targetGoalDate?: string; // YYYY-MM-DD target goal date
  customTargetCalories?: number;
  userPhotoUrl?: string; // Base64 or image URL for personal photo
  macroRatio: {
    carbs: number;   // percentage e.g. 40
    protein: number; // percentage e.g. 30
    fat: number;     // percentage e.g. 30
  };
}

export interface WeightLossMilestone {
  stageId: string;
  stageName: string;
  weightLossKg: number;
  targetWeightKg: number;
  estimatedBodyFat: number;
  estimatedWaistDiffCm: number;
  muscleDefinitionScore: number;
  description: string;
  simulatedImagePrompt: string;
}

export interface RecommendedExercise {
  id: string;
  name: string;
  durationMinutes: number;
  caloriesBurned: number;
  category: 'cardio' | 'strength' | 'hiit' | 'flexibility';
  intensity: '상' | '중' | '하';
  description: string;
  trainerTip: string;
}

export interface BodyMetricsCalculated {
  bmi: number;
  bmiStatus: '저체중' | '정상' | '과체중' | '비만' | '고도비만';
  bmiColor: string;
  bmr: number;
  tdee: number;
  targetDailyCalories: number;
  dailyCalorieDeficit: number;
  targetProteinGrams: number;
  targetCarbsGrams: number;
  targetFatGrams: number;
  projectedDays: number;
  projectedWeeks: number;
  projectedTargetDate: string;
  weeklyWeightLossKg: number;
  // Goal Date Specific Calculation Fields
  targetGoalDate?: string;
  daysRemaining?: number;
  requiredDailyDeficit?: number;
  isTargetDateSet?: boolean;
  targetDateWarning?: string;
  recommendedExercises: RecommendedExercise[];
}

export interface TrajectoryPoint {
  week: number;
  dateStr: string;
  projectedWeight: number;
  actualWeight?: number;
  recommendedWeight: number; // -0.5 kg/week
  conservativeWeight: number; // -0.25 kg/week
  aggressiveWeight: number;   // -0.75 kg/week
}

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealItem {
  id: string;
  name: string;
  category: MealCategory;
  calories: number;
  carbsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  amount: string;
  time?: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  weightKg?: number;
  waterIntakeMl: number;
  meals: MealItem[];
  exerciseCaloriesBurned: number;
  notes?: string;
  mood?: 'happy' | 'neutral' | 'tired' | 'motivated';
}

export interface FoodPreset {
  id: string;
  name: string;
  category: MealCategory;
  calories: number;
  carbsGrams: number;
  proteinGrams: number;
  fatGrams: number;
  amount: string;
  tags?: string[];
}

export interface AdminStats {
  totalUsers: number;
  activeToday: number;
  totalMealsLogged: number;
  totalWeightLossKg: number;
  avgCaloriesDeficit: number;
  aiScansCount: number;
  foodPresetsCount: number;
  systemStatus: 'healthy' | 'warning' | 'degraded';
}

export interface SystemUser {
  id: string;
  name: string;
  gender: Gender;
  currentWeightKg: number;
  targetWeightKg: number;
  startWeightKg: number;
  joinedDate: string;
  lastActive: string;
  loggedMealsCount: number;
  totalLossKg: number;
  status: 'active' | 'paused' | 'goal_reached';
}

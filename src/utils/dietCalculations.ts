import { UserProfile, BodyMetricsCalculated, TrajectoryPoint, DailyLog } from '../types';

/**
 * Calculates BMR using Mifflin-St Jeor equation
 */
export function calculateBMR(gender: string, weightKg: number, heightCm: number, age: number): number {
  if (weightKg <= 0 || heightCm <= 0 || age <= 0) return 0;
  if (gender === 'male') {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
  } else {
    return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age - 161);
  }
}

/**
 * Multiplies BMR by activity multiplier to calculate TDEE
 */
export function calculateTDEE(bmr: number, activityLevel: string): number {
  const multipliers: Record<string, number> = {
    sedentary: 1.2,       // 비활동적 (주로 앉아서 생활)
    light: 1.375,         // 가벼운 활동 (주 1-3회 가벼운 운동)
    moderate: 1.55,       // 보통 활동 (주 3-5회 중등도 운동)
    active: 1.725,        // 적극적 활동 (주 6-7회 격렬한 운동)
    very_active: 1.9,     // 매우 적극적 (고강도 운동 및 육체 노동)
  };
  const factor = multipliers[activityLevel] || 1.375;
  return Math.round(bmr * factor);
}

/**
 * Calculates BMI and returns status & badge color
 */
export function calculateBMI(weightKg: number, heightCm: number): { bmi: number; status: '저체중' | '정상' | '과체중' | '비만' | '고도비만'; color: string } {
  if (heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, status: '정상', color: '#10B981' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (bmi < 18.5) {
    return { bmi, status: '저체중', color: '#3B82F6' };
  } else if (bmi < 23.0) {
    return { bmi, status: '정상', color: '#10B981' };
  } else if (bmi < 25.0) {
    return { bmi, status: '과체중', color: '#F59E0B' };
  } else if (bmi < 30.0) {
    return { bmi, status: '비만', color: '#EF4444' };
  } else {
    return { bmi, status: '고도비만', color: '#8B5CF6' };
  }
}

/**
 * Calculates complete body metrics and projected diet duration
 */
export function calculateBodyMetrics(profile: UserProfile): BodyMetricsCalculated {
  const bmr = calculateBMR(profile.gender, profile.currentWeightKg, profile.heightCm, profile.age);
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  const { bmi, status: bmiStatus, color: bmiColor } = calculateBMI(profile.currentWeightKg, profile.heightCm);

  // Target calorie calculations based on pace or custom calorie target
  let targetDailyCalories: number;
  let dailyCalorieDeficit: number;

  if (profile.customTargetCalories && profile.customTargetCalories > 500) {
    targetDailyCalories = profile.customTargetCalories;
    dailyCalorieDeficit = Math.max(0, tdee - targetDailyCalories);
  } else {
    // 1kg fat = 7700 kcal
    // weekly deficit needed for targetPaceKgPerWeek = profile.targetPaceKgPerWeek * 7700
    // daily deficit needed = (profile.targetPaceKgPerWeek * 7700) / 7
    dailyCalorieDeficit = Math.round((profile.targetPaceKgPerWeek * 7700) / 7);
    targetDailyCalories = Math.max(800, tdee - dailyCalorieDeficit);
  }

  // Calculate Macros
  // Carbs = 4 kcal/g, Protein = 4 kcal/g, Fat = 9 kcal/g
  const targetCarbsGrams = Math.round((targetDailyCalories * (profile.macroRatio.carbs / 100)) / 4);
  const targetProteinGrams = Math.round((targetDailyCalories * (profile.macroRatio.protein / 100)) / 4);
  const targetFatGrams = Math.round((targetDailyCalories * (profile.macroRatio.fat / 100)) / 9);

  // Weight loss goal calculation
  const weightToLoseKg = Math.max(0, profile.currentWeightKg - profile.targetWeightKg);
  const totalCalorieDeficitNeeded = weightToLoseKg * 7700;

  let projectedDays = 0;
  if (dailyCalorieDeficit > 0 && weightToLoseKg > 0) {
    projectedDays = Math.ceil(totalCalorieDeficitNeeded / dailyCalorieDeficit);
  }

  const projectedWeeks = Number((projectedDays / 7).toFixed(1));
  const weeklyWeightLossKg = Number(((dailyCalorieDeficit * 7) / 7700).toFixed(2));

  // Projected target date string formatted in Korean
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + projectedDays);
  const projectedTargetDate = `${targetDate.getFullYear()}년 ${targetDate.getMonth() + 1}월 ${targetDate.getDate()}일`;

  return {
    bmi,
    bmiStatus,
    bmiColor,
    bmr,
    tdee,
    targetDailyCalories,
    dailyCalorieDeficit,
    targetProteinGrams,
    targetCarbsGrams,
    targetFatGrams,
    projectedDays,
    projectedWeeks,
    projectedTargetDate,
    weeklyWeightLossKg,
  };
}

/**
 * Generates trajectory timeline data for chart plotting
 */
export function generateTrajectoryPoints(
  profile: UserProfile,
  metrics: BodyMetricsCalculated,
  historyLogs: DailyLog[] = []
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  const startWeight = profile.currentWeightKg;
  const targetWeight = profile.targetWeightKg;
  const weightToLose = Math.max(0, startWeight - targetWeight);

  if (weightToLose === 0) {
    return [
      {
        week: 0,
        dateStr: '오늘',
        projectedWeight: startWeight,
        recommendedWeight: startWeight,
        conservativeWeight: startWeight,
        aggressiveWeight: startWeight,
      },
    ];
  }

  // Determine max weeks to plot (up to target weight achieved, capped at 24 weeks)
  const userWeeklyRate = metrics.weeklyWeightLossKg > 0 ? metrics.weeklyWeightLossKg : 0.5;
  const estimatedWeeksNeeded = Math.min(24, Math.max(4, Math.ceil(weightToLose / userWeeklyRate) + 2));

  const today = new Date();

  // Create map of past logs if available for actual weight plotting
  const logWeightMap = new Map<string, number>();
  historyLogs.forEach((log) => {
    if (log.weightKg) {
      logWeightMap.set(log.date, log.weightKg);
    }
  });

  for (let week = 0; week <= estimatedWeeksNeeded; week++) {
    const pointDate = new Date(today);
    pointDate.setDate(today.getDate() + week * 7);

    const month = pointDate.getMonth() + 1;
    const day = pointDate.getDate();
    const dateStr = week === 0 ? '오늘' : `${month}/${day} (${week}주차)`;
    const isoDateStr = pointDate.toISOString().split('T')[0];

    // User plan projection
    const userLoss = week * userWeeklyRate;
    const projectedWeight = Math.max(targetWeight, Number((startWeight - userLoss).toFixed(1)));

    // Standard baseline scenario projections
    // Recommended safe rate: 0.5 kg/week
    const recLoss = week * 0.5;
    const recommendedWeight = Math.max(targetWeight, Number((startWeight - recLoss).toFixed(1)));

    // Conservative rate: 0.25 kg/week
    const consLoss = week * 0.25;
    const conservativeWeight = Math.max(targetWeight, Number((startWeight - consLoss).toFixed(1)));

    // Aggressive rate: 0.75 kg/week
    const aggLoss = week * 0.75;
    const aggressiveWeight = Math.max(targetWeight, Number((startWeight - aggLoss).toFixed(1)));

    // Actual weight from log if this is week 0
    let actualWeight: number | undefined = undefined;
    if (week === 0) {
      actualWeight = startWeight;
    } else if (logWeightMap.has(isoDateStr)) {
      actualWeight = logWeightMap.get(isoDateStr);
    }

    points.push({
      week,
      dateStr,
      projectedWeight,
      actualWeight,
      recommendedWeight,
      conservativeWeight,
      aggressiveWeight,
    });
  }

  return points;
}

/**
 * Returns health & safety warnings for dieters
 */
export function getMetabolicSafetyAlerts(profile: UserProfile, metrics: BodyMetricsCalculated) {
  const alerts: { level: 'warning' | 'info' | 'danger'; title: string; message: string }[] = [];

  // Calorie below BMR check
  if (metrics.targetDailyCalories < metrics.bmr) {
    alerts.push({
      level: 'danger',
      title: '⚠️ 기초대사량(BMR) 미만 섭취 주의',
      message: `설정한 섭취 칼로리(${metrics.targetDailyCalories.toLocaleString()}kcal)가 기초대사량(${metrics.bmr.toLocaleString()}kcal)보다 낮습니다. 장기적으로 신진대사가 저하되고 근손실 및 요요현상이 발생할 위험이 높습니다. 최소 ${metrics.bmr.toLocaleString()}kcal 이상 섭취를 권장합니다.`,
    });
  }

  // Weight loss pace too fast check (> 1kg/week)
  if (metrics.weeklyWeightLossKg > 1.0) {
    alerts.push({
      level: 'warning',
      title: '⚡ 과도한 감량 속도 주의',
      message: `주당 감량 목표(${metrics.weeklyWeightLossKg}kg)가 다소 급격합니다. 주당 0.5~0.8kg 감량이 체지방 위주의 건강한 다이어트에 가장 적합합니다.`,
    });
  }

  // Protein adequacy check
  const minProteinGrams = Math.round(profile.currentWeightKg * 1.2);
  if (metrics.targetProteinGrams < minProteinGrams) {
    alerts.push({
      level: 'info',
      title: '💡 단백질 섭취 증량 권장',
      message: `현재 단백질 목표(${metrics.targetProteinGrams}g)가 체중 대비 다소 낮습니다. 감량 기간 중 근육량 보존을 위해 최소 하루 ${minProteinGrams}g 이상의 단백질 섭취를 추천합니다.`,
    });
  }

  return alerts;
}

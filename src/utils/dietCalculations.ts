import { UserProfile, BodyMetricsCalculated, TrajectoryPoint, DailyLog, RecommendedExercise } from '../types';

/**
 * Generates tailored PT recommended exercises with exact calorie burn calculations
 */
export function getRecommendedExercisesForUser(weightKg: number, targetDeficit: number): RecommendedExercise[] {
  // Calorie burn multiplier based on body weight
  const weightFactor = Math.max(0.8, weightKg / 70);

  return [
    {
      id: 'ex_1',
      name: '🔥 인터벌 러닝 & 야외 런',
      durationMinutes: 30,
      caloriesBurned: Math.round(270 * weightFactor),
      category: 'cardio',
      intensity: '상',
      description: '2분 빠른 달리기 + 1분 가벼운 걸음 반복으로 심박수 80% 이상 유지',
      trainerTip: '체지방 연소 효율이 가장 높은 PT 전담 유산소 루틴입니다.',
    },
    {
      id: 'ex_2',
      name: '🏋️ 하체 대근육 스쿼트 & 데드리프트',
      durationMinutes: 40,
      caloriesBurned: Math.round(240 * weightFactor),
      category: 'strength',
      intensity: '상',
      description: '스쿼트 4세트 + 룸메니안 데드리프트 4세트 + 런지 3세트',
      trainerTip: '하체 대근육을 자극하여 감량 기간 중 기초대사량 감소를 예방합니다.',
    },
    {
      id: 'ex_3',
      name: '🧗 천국의 계단 (스텝밀)',
      durationMinutes: 20,
      caloriesBurned: Math.round(210 * weightFactor),
      category: 'hiit',
      intensity: '상',
      description: '속도 6~8유지, 코어 힘을 주고 둔근(엉덩이)으로 계단 누르기',
      trainerTip: '20분만 타도 강력한 땀과 체지방 분해 효과를 발휘하는 아이템입니다.',
    },
    {
      id: 'ex_4',
      name: '💪 상체 & 코어 밸런스 루틴',
      durationMinutes: 30,
      caloriesBurned: Math.round(180 * weightFactor),
      category: 'strength',
      intensity: '중',
      description: '랫풀다운 4세트 + 푸시업 3세트 + 플랭크 1분 x 3회',
      trainerTip: '매끈한 쇄골 line과 당당한 숄더 라인을 만들어 주는 라인 정돈 루틴.',
    },
    {
      id: 'ex_5',
      name: '🚴 실내 사이클 고강도 타바타',
      durationMinutes: 30,
      caloriesBurned: Math.round(230 * weightFactor),
      category: 'hiit',
      intensity: '중',
      description: '20초 폭풍 페달링 + 10초 휴식 8세트 반복 (총 3라운드)',
      trainerTip: '무릎 관절 부담 없이 공복이나 저녁에 수행하기 좋은 카드리오입니다.',
    },
    {
      id: 'ex_6',
      name: '🚶 인터벌 파워 워킹 (경사도 걷기)',
      durationMinutes: 45,
      caloriesBurned: Math.round(200 * weightFactor),
      category: 'cardio',
      intensity: '하',
      description: '트레드밀 경사도 5~8%, 속도 5.5km/h 지속 파워 워킹',
      trainerTip: '근손실 없이 유산소 지방 연소를 도모하는 안정적인 루틴입니다.',
    },
  ];
}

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

  // Weight loss goal calculation
  const weightToLoseKg = Math.max(0, profile.currentWeightKg - profile.targetWeightKg);
  const totalCalorieDeficitNeeded = weightToLoseKg * 7700;

  // Target calorie calculations variables
  let targetDailyCalories = 0;
  let dailyCalorieDeficit = 0;

  // Check if user set a specific Target Goal Date (목표 도달 희망 일자)
  let daysRemaining: number | undefined = undefined;
  let requiredDailyDeficit: number | undefined = undefined;
  let isTargetDateSet = false;
  let targetDateWarning: string | undefined = undefined;

  if (profile.targetGoalDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const goalDate = new Date(profile.targetGoalDate);
    goalDate.setHours(0, 0, 0, 0);

    const diffTime = goalDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0 && weightToLoseKg > 0) {
      isTargetDateSet = true;
      daysRemaining = diffDays;
      requiredDailyDeficit = Math.round(totalCalorieDeficitNeeded / daysRemaining);

      // Override daily calorie deficit & intake according to user's Target Goal Date
      dailyCalorieDeficit = requiredDailyDeficit;
      targetDailyCalories = Math.max(800, tdee - dailyCalorieDeficit);

      if (requiredDailyDeficit > 1100) {
        targetDateWarning = `⚠️ D-${daysRemaining}일 내 ${weightToLoseKg}kg 감량을 위해서는 하루 ${requiredDailyDeficit.toLocaleString()}kcal 칼로리 적자가 필요합니다. 극단적 단식보다 매일 300~500kcal 고강도 유산소/근력 운동 병행을 권장합니다!`;
      } else if (targetDailyCalories < bmr) {
        targetDateWarning = `💡 목표 일자가 매우 촉박하여 섭취 칼로리가 기초대사량(${bmr.toLocaleString()}kcal)보다 낮아질 위험이 있습니다. 건강을 위해 섭취는 최소 ${bmr.toLocaleString()}kcal로 유지하고 운동으로 부족분을 소모하세요!`;
      }
    }
  }

  // Target calorie calculations based on pace or custom calorie target (if not set by targetGoalDate)
  if (!isTargetDateSet) {
    if (profile.customTargetCalories && profile.customTargetCalories > 500) {
      targetDailyCalories = profile.customTargetCalories;
      dailyCalorieDeficit = Math.max(0, tdee - targetDailyCalories);
    } else {
      // 1kg fat = 7700 kcal
      dailyCalorieDeficit = Math.round((profile.targetPaceKgPerWeek * 7700) / 7);
      targetDailyCalories = Math.max(800, tdee - dailyCalorieDeficit);
    }
  }

  // Calculate Macros
  // Carbs = 4 kcal/g, Protein = 4 kcal/g, Fat = 9 kcal/g
  const targetCarbsGrams = Math.round((targetDailyCalories * (profile.macroRatio.carbs / 100)) / 4);
  const targetProteinGrams = Math.round((targetDailyCalories * (profile.macroRatio.protein / 100)) / 4);
  const targetFatGrams = Math.round((targetDailyCalories * (profile.macroRatio.fat / 100)) / 9);

  let projectedDays = daysRemaining ?? 0;
  if (!isTargetDateSet && dailyCalorieDeficit > 0 && weightToLoseKg > 0) {
    projectedDays = Math.ceil(totalCalorieDeficitNeeded / dailyCalorieDeficit);
  }

  const projectedWeeks = Number((projectedDays / 7).toFixed(1));
  const weeklyWeightLossKg = Number(((dailyCalorieDeficit * 7) / 7700).toFixed(2));

  // Projected target date string formatted in Korean
  let projectedTargetDate = profile.targetGoalDate || '';
  if (!projectedTargetDate || !isTargetDateSet) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + projectedDays);
    projectedTargetDate = `${targetDate.getFullYear()}년 ${targetDate.getMonth() + 1}월 ${targetDate.getDate()}일`;
  } else {
    const gDate = new Date(profile.targetGoalDate);
    projectedTargetDate = `${gDate.getFullYear()}년 ${gDate.getMonth() + 1}월 ${gDate.getDate()}일`;
  }

  // Generate customized PT recommended exercises with exact calorie burn numbers
  const recommendedExercises = getRecommendedExercisesForUser(profile.currentWeightKg, dailyCalorieDeficit);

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
    targetGoalDate: profile.targetGoalDate,
    daysRemaining,
    requiredDailyDeficit,
    isTargetDateSet,
    targetDateWarning,
    recommendedExercises,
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

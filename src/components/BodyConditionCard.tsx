import React, { useState } from 'react';
import { UserProfile, BodyMetricsCalculated, Gender, ActivityLevel, RecommendedExercise } from '../types';
import { Scale, Zap, Flame, Target, Info, Check, Sparkles, Camera, Upload, Trash2, User, Calendar, Dumbbell, Activity, PlusCircle, AlertTriangle } from 'lucide-react';

interface BodyConditionCardProps {
  profile: UserProfile;
  onChangeProfile: (updated: UserProfile) => void;
  metrics: BodyMetricsCalculated;
  onLogExercise?: (exerciseName: string, calories: number) => void;
}

export const BodyConditionCard: React.FC<BodyConditionCardProps> = ({ profile, onChangeProfile, metrics, onLogExercise }) => {
  const [loggedNotice, setLoggedNotice] = useState<string | null>(null);

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    onChangeProfile({
      ...profile,
      [field]: value,
    });
  };

  const handleLogExerciseClick = (ex: RecommendedExercise) => {
    if (onLogExercise) {
      onLogExercise(ex.name, ex.caloriesBurned);
      setLoggedNotice(`✅ '${ex.name}' (${ex.caloriesBurned}kcal) 운동이 오늘 식단/운동 일지에 기록되었습니다!`);
      setTimeout(() => setLoggedNotice(null), 3500);
    }
  };

  const activityOptions: { value: ActivityLevel; label: string; desc: string; factor: string }[] = [
    { value: 'sedentary', label: '비활동적', desc: '주로 앉아서 업무/생활 (운동 거의 없음)', factor: '×1.2' },
    { value: 'light', label: '가벼운 활동', desc: '주 1~3회 가벼운 운동 or 걷기', factor: '×1.375' },
    { value: 'moderate', label: '보통 활동', desc: '주 3~5회 중등도 운동 or 활발한 활동', factor: '×1.55' },
    { value: 'active', label: '적극적 활동', desc: '주 6~7회 격렬한 운동 or 육체 노동', factor: '×1.725' },
    { value: 'very_active', label: '매우 적극적', desc: '매일 고강도 운동 및 육체 노동', factor: '×1.9' },
  ];

  const paceOptions = [
    { pace: 0.25, label: '완만 감량 (-0.25kg/주)', desc: '하루 -275kcal 적자, 스트레스 최소화' },
    { pace: 0.5, label: '추천 표준 (-0.5kg/주)', desc: '하루 -550kcal 적자, 체지방 위주 건강한 감량' },
    { pace: 0.75, label: '빠른 감량 (-0.75kg/주)', desc: '하루 -825kcal 적자, 타이트한 단기 관리' },
    { pace: 1.0, label: '초강력 감량 (-1.0kg/주)', desc: '하루 -1,100kcal 적자, 철저한 식단 필수' },
  ];

  const macroPresets = [
    { name: '균형 잡힌 다이어트', carbs: 40, protein: 35, fat: 25, desc: '지속 가능한 가장 표준적인 비율 (40/35/25)' },
    { name: '저탄고단 (High Protein)', carbs: 25, protein: 45, fat: 30, desc: '근손실 최소화 및 높은 포만감 (25/45/30)' },
    { name: '키토/저탄수', carbs: 15, protein: 35, fat: 50, desc: '탄수화물 극소화 지방 활용 (15/35/50)' },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* BMI Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">BMI 체질량지수</span>
            <span
              className="text-xs font-bold px-2.5 py-0.5 rounded-full text-white"
              style={{ backgroundColor: metrics.bmiColor }}
            >
              {metrics.bmiStatus}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{metrics.bmi}</span>
            <span className="text-xs text-slate-500">kg/m²</span>
          </div>

          {/* Simple Visual Bar */}
          <div className="mt-3">
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
              <div className="w-[20%] bg-blue-400" title="저체중 (<18.5)" />
              <div className="w-[25%] bg-emerald-500" title="정상 (18.5~22.9)" />
              <div className="w-[20%] bg-amber-400" title="과체중 (23.0~24.9)" />
              <div className="w-[35%] bg-red-400" title="비만 (≥25.0)" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>18.5</span>
              <span>23.0</span>
              <span>25.0</span>
            </div>
          </div>
        </div>

        {/* BMR Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">기초대사량 (BMR)</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900">{metrics.bmr.toLocaleString()}</span>
            <span className="text-xs font-medium text-slate-500">kcal/일</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 leading-tight">
            숨만 쉬어도 생명 유지를 위해 소비되는 고정 에너지
          </p>
        </div>

        {/* TDEE Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">활동대사량 (TDEE)</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900">{metrics.tdee.toLocaleString()}</span>
            <span className="text-xs font-medium text-slate-500">kcal/일</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 leading-tight">
            일상 소모 총 열량 (BMR + 활동소모량)
          </p>
        </div>

        {/* Target Daily Calorie Card */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-5 rounded-2xl text-white shadow-md shadow-emerald-500/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">목표 일일 칼로리</span>
            <Target className="w-4 h-4 text-emerald-200" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold">{metrics.targetDailyCalories.toLocaleString()}</span>
            <span className="text-xs font-medium text-emerald-100">kcal/일</span>
          </div>
          <div className="mt-2 text-xs font-medium text-emerald-100 flex items-center gap-1">
            <span>매일 -{metrics.dailyCalorieDeficit} kcal 적자</span>
            <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">-{metrics.weeklyWeightLossKg}kg/주</span>
          </div>
        </div>
      </div>

      {/* Main Profile Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">신체 프로필 & 다이어트 목표 설정</h2>
          </div>
          <span className="text-xs text-slate-500">변경 시 예상 다이어트 기간이 실시간 재계산됩니다</span>
        </div>

        {/* Personal Body Photo Upload Box */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 border-2 border-emerald-500/40 shrink-0 shadow-xs">
              {profile.userPhotoUrl ? (
                <img
                  src={profile.userPhotoUrl}
                  alt="Personal Photo"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                  <User className="w-8 h-8" />
                </div>
              )}
            </div>

            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <span>개인 눈바디 프로필 사진</span>
                {profile.userPhotoUrl && (
                  <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                    등록 완료
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                AI 감량 시뮬레이터에서 -3kg~-10kg 감량 예상 바디를 생성할 때 활용됩니다.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-3.5 h-3.5" />
              <span>사진 등록</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      handleInputChange('userPhotoUrl', reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>

            {profile.userPhotoUrl && (
              <button
                type="button"
                onClick={() => handleInputChange('userPhotoUrl', undefined)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-slate-200 cursor-pointer"
                title="사진 삭제"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Gender & Age */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">성별</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="gender-male"
                  onClick={() => handleInputChange('gender', 'male')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    profile.gender === 'male'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  남성 (Male)
                </button>
                <button
                  type="button"
                  id="gender-female"
                  onClick={() => handleInputChange('gender', 'female')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    profile.gender === 'female'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  여성 (Female)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">나이 (만)</label>
              <div className="relative">
                <input
                  type="number"
                  id="input-age"
                  min="10"
                  max="100"
                  value={profile.age}
                  onChange={(e) => handleInputChange('age', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold text-slate-800"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">세</span>
              </div>
            </div>
          </div>

          {/* Height & Weight */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">신장 (키)</label>
              <div className="relative">
                <input
                  type="number"
                  id="input-height"
                  min="100"
                  max="250"
                  step="0.5"
                  value={profile.heightCm}
                  onChange={(e) => handleInputChange('heightCm', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold text-slate-800"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">cm</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">현재 체중</label>
              <div className="relative">
                <input
                  type="number"
                  id="input-current-weight"
                  min="30"
                  max="250"
                  step="0.1"
                  value={profile.currentWeightKg}
                  onChange={(e) => handleInputChange('currentWeightKg', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold text-slate-800"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">kg</span>
              </div>
            </div>
          </div>

          {/* Target Weight & Body Fat */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">목표 체중</label>
              <div className="relative">
                <input
                  type="number"
                  id="input-target-weight"
                  min="30"
                  max="200"
                  step="0.1"
                  value={profile.targetWeightKg}
                  onChange={(e) => handleInputChange('targetWeightKg', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-800 bg-emerald-50/30"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-emerald-600 font-bold">kg</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">체지방률 (선택 사항)</label>
              <div className="relative">
                <input
                  type="number"
                  id="input-body-fat"
                  min="3"
                  max="60"
                  step="0.5"
                  value={profile.bodyFatPercent || ''}
                  placeholder="예: 22.5"
                  onChange={(e) => handleInputChange('bodyFatPercent', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold text-slate-800"
                />
                <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium">%</span>
              </div>
            </div>

            {/* Target Goal Date Field (목표 도달 희망 일자) */}
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>원하는 목표 도달 일자 (D-Day)</span>
                </span>
                {metrics.isTargetDateSet && metrics.daysRemaining && (
                  <span className="bg-emerald-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full shadow-xs">
                    D-{metrics.daysRemaining}일
                  </span>
                )}
              </label>
              <input
                type="date"
                id="input-target-date"
                value={profile.targetGoalDate || ''}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => handleInputChange('targetGoalDate', e.target.value ? e.target.value : undefined)}
                className="w-full px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50/40 text-slate-800 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                {metrics.isTargetDateSet
                  ? `지정한 날짜까지 하루 ${metrics.requiredDailyDeficit?.toLocaleString()}kcal 적자 필요 (일일 섭취 ${metrics.targetDailyCalories.toLocaleString()}kcal)`
                  : '원하는 도달 일자를 입력하면 필요 칼로리와 운동량이 자동 계산됩니다.'}
              </p>
            </div>
          </div>
        </div>

        {/* Target Date Warning Alert if applicable */}
        {metrics.targetDateWarning && (
          <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">PT 트레이너 긴급 칼로리 가이드:</span> {metrics.targetDateWarning}
            </div>
          </div>
        )}

        {/* Activity Level Selection */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-800 mb-3 flex items-center justify-between">
            <span>평소 활동량 수준 (TDEE 계수)</span>
            <span className="text-[11px] text-slate-400 font-normal">운동량에 맞춰 선택하세요</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {activityOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                id={`activity-${opt.value}`}
                onClick={() => handleInputChange('activityLevel', opt.value)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  profile.activityLevel === opt.value
                    ? 'border-emerald-500 bg-emerald-50/70 text-slate-900 shadow-xs ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold">{opt.label}</span>
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 bg-slate-100 rounded text-slate-500">
                      {opt.factor}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-tight">{opt.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Target Weight Loss Pace Selector */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-800 mb-3 flex items-center justify-between">
            <span>다이어트 속도 (주당 목표 감량량)</span>
            <span className="text-[11px] font-semibold text-emerald-600">
              현재 설정: 주 -{profile.targetPaceKgPerWeek}kg 감량 (하루 -{metrics.dailyCalorieDeficit} kcal)
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {paceOptions.map((item) => (
              <button
                key={item.pace}
                type="button"
                id={`pace-${item.pace}`}
                onClick={() => handleInputChange('targetPaceKgPerWeek', item.pace)}
                className={`p-3.5 rounded-xl border transition-all text-left cursor-pointer ${
                  profile.targetPaceKgPerWeek === item.pace
                    ? 'border-emerald-500 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold">{item.label}</span>
                  {profile.targetPaceKgPerWeek === item.pace && <Check className="w-4 h-4 text-white" />}
                </div>
                <p className={`text-[11px] leading-tight ${profile.targetPaceKgPerWeek === item.pace ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {item.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Macro Nutrient Ratio Presets */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-slate-800">영양소 비율 (탄 : 단 : 지)</label>
            <div className="text-xs font-semibold text-slate-600">
              목표: <span className="text-amber-600">탄 {metrics.targetCarbsGrams}g</span> /{' '}
              <span className="text-emerald-600">단 {metrics.targetProteinGrams}g</span> /{' '}
              <span className="text-indigo-600">지 {metrics.targetFatGrams}g</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {macroPresets.map((m) => {
              const isSelected =
                profile.macroRatio.carbs === m.carbs &&
                profile.macroRatio.protein === m.protein &&
                profile.macroRatio.fat === m.fat;

              return (
                <button
                  key={m.name}
                  type="button"
                  id={`macro-${m.carbs}-${m.protein}`}
                  onClick={() =>
                    handleInputChange('macroRatio', {
                      carbs: m.carbs,
                      protein: m.protein,
                      fat: m.fat,
                    })
                  }
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/80 text-slate-900 ring-1 ring-emerald-500'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-xs mb-1">
                    <span>{m.name}</span>
                    <span className="text-emerald-600">
                      {m.carbs}%:{m.protein}%:{m.fat}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">{m.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* PT Recommended Exercises & Calorie Burn Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                🔥 PT 전담 트레이너 추천 운동 & 소모 칼로리 (체중 {profile.currentWeightKg}kg 맞춤)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                하루 목표 적자 칼로리(-{metrics.dailyCalorieDeficit}kcal) 달성을 위한 맞춤 루틴입니다.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full self-start sm:self-auto">
            6가지 PT 맞춤 루틴
          </span>
        </div>

        {/* Log Toast Notice */}
        {loggedNotice && (
          <div className="p-3 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs animate-bounce flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{loggedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.recommendedExercises.map((ex) => (
            <div
              key={ex.id}
              className="p-4 rounded-2xl border border-slate-200/80 hover:border-emerald-300 bg-slate-50/50 hover:bg-emerald-50/20 transition-all flex flex-col justify-between space-y-3 shadow-2xs group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                    {ex.name}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                    강도: {ex.intensity}
                  </span>
                </div>

                <div className="flex items-baseline justify-between bg-white p-2.5 rounded-xl border border-slate-200/60 mb-2.5">
                  <span className="text-xs text-slate-500 font-medium">{ex.durationMinutes}분 수행 시</span>
                  <span className="text-base font-black text-emerald-600 flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                    <span>-{ex.caloriesBurned} kcal 소모</span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-2">{ex.description}</p>
                <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-lg font-medium border border-emerald-100">
                  💡 <span className="font-bold">PT Tip:</span> {ex.trainerTip}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleLogExerciseClick(ex)}
                className="w-full py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs group-hover:shadow-md"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>오늘 운동 일지에 소모칼로리 추가</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { UserProfile, BodyMetricsCalculated, DailyLog, MealItem, MealCategory, FoodPreset } from '../types';
import { getStoredFoodPresets } from '../utils/localStorageStore';
import { Utensils, Plus, Trash2, Droplets, Flame, Search, ChevronLeft, ChevronRight, Check, Dumbbell, Coffee, Sun, Moon, Pizza } from 'lucide-react';

interface DailyMealTrackerProps {
  profile: UserProfile;
  metrics: BodyMetricsCalculated;
  dailyLogs: DailyLog[];
  onUpdateLog: (log: DailyLog) => void;
}

export const DailyMealTracker: React.FC<DailyMealTrackerProps> = ({ profile, metrics, dailyLogs, onUpdateLog }) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<MealCategory | 'all'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Custom meal input state
  const [customMealCategory, setCustomMealCategory] = useState<MealCategory>('lunch');
  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState<number>(0);
  const [customCarbs, setCustomCarbs] = useState<number>(0);
  const [customProtein, setCustomProtein] = useState<number>(0);
  const [customFat, setCustomFat] = useState<number>(0);
  const [customAmount, setCustomAmount] = useState('11인분');

  // Find or create current selected date log
  const currentLog: DailyLog = dailyLogs.find((l) => l.date === selectedDate) || {
    date: selectedDate,
    waterIntakeMl: 0,
    meals: [],
    exerciseCaloriesBurned: 0,
    notes: '',
  };

  // Date Navigation Helpers
  const handleDateChange = (offsetDays: number) => {
    const cur = new Date(selectedDate);
    cur.setDate(cur.getDate() + offsetDays);
    setSelectedDate(cur.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  // Nutritional totals
  const totalCalories = currentLog.meals.reduce((sum, m) => sum + m.calories, 0);
  const totalCarbs = currentLog.meals.reduce((sum, m) => sum + m.carbsGrams, 0);
  const totalProtein = currentLog.meals.reduce((sum, m) => sum + m.proteinGrams, 0);
  const totalFat = currentLog.meals.reduce((sum, m) => sum + m.fatGrams, 0);

  const netCalories = totalCalories - currentLog.exerciseCaloriesBurned;
  const remainingCalories = metrics.targetDailyCalories - netCalories;

  // Progress percentage
  const caloriePercent = Math.min(100, Math.round((totalCalories / metrics.targetDailyCalories) * 100));

  // Add Preset Food
  const handleAddPreset = (preset: FoodPreset) => {
    const newMeal: MealItem = {
      id: 'm_' + Date.now() + Math.random().toString(36).substring(2, 5),
      name: preset.name,
      category: preset.category,
      calories: preset.calories,
      carbsGrams: preset.carbsGrams,
      proteinGrams: preset.proteinGrams,
      fatGrams: preset.fatGrams,
      amount: preset.amount,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedLog: DailyLog = {
      ...currentLog,
      meals: [...currentLog.meals, newMeal],
    };
    onUpdateLog(updatedLog);
  };

  // Add Custom Food
  const handleAddCustomMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || customCalories <= 0) return;

    const newMeal: MealItem = {
      id: 'm_' + Date.now(),
      name: customName,
      category: customMealCategory,
      calories: Number(customCalories),
      carbsGrams: Number(customCarbs),
      proteinGrams: Number(customProtein),
      fatGrams: Number(customFat),
      amount: customAmount || '1회분',
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedLog: DailyLog = {
      ...currentLog,
      meals: [...currentLog.meals, newMeal],
    };
    onUpdateLog(updatedLog);

    // Reset form
    setCustomName('');
    setCustomCalories(0);
    setCustomCarbs(0);
    setCustomProtein(0);
    setCustomFat(0);
    setIsAddModalOpen(false);
  };

  // Remove Meal
  const handleRemoveMeal = (mealId: string) => {
    const updatedLog: DailyLog = {
      ...currentLog,
      meals: currentLog.meals.filter((m) => m.id !== mealId),
    };
    onUpdateLog(updatedLog);
  };

  // Water Intake Update
  const handleAddWater = (amountMl: number) => {
    const newWater = Math.max(0, currentLog.waterIntakeMl + amountMl);
    onUpdateLog({
      ...currentLog,
      waterIntakeMl: newWater,
    });
  };

  // Load Food Presets from LocalStorage
  const [foodPresets, setFoodPresets] = useState<FoodPreset[]>(() => getStoredFoodPresets());

  useEffect(() => {
    setFoodPresets(getStoredFoodPresets());
  }, [isAddModalOpen]);

  // Filter presets
  const filteredPresets = foodPresets.filter((p) => {
    const matchesSearch = p.name.includes(searchQuery) || (p.tags && p.tags.some((t) => t.includes(searchQuery)));
    const matchesCategory = activeCategoryFilter === 'all' || p.category === activeCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (cat: MealCategory) => {
    switch (cat) {
      case 'breakfast':
        return <Coffee className="w-4 h-4 text-amber-500" />;
      case 'lunch':
        return <Sun className="w-4 h-4 text-orange-500" />;
      case 'dinner':
        return <Moon className="w-4 h-4 text-indigo-500" />;
      case 'snack':
        return <Pizza className="w-4 h-4 text-emerald-500" />;
    }
  };

  const getCategoryName = (cat: MealCategory) => {
    switch (cat) {
      case 'breakfast':
        return '아침';
      case 'lunch':
        return '점심';
      case 'dinner':
        return '저녁';
      case 'snack':
        return '간식/보충제';
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Header Control */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
        <button
          onClick={() => handleDateChange(-1)}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>어제</span>
        </button>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm font-bold text-slate-900 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {isToday && (
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              오늘
            </span>
          )}
        </div>

        <button
          onClick={() => handleDateChange(1)}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
        >
          <span>내일</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Daily Nutrition Budget Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-emerald-600" />
              오늘의 칼로리 & 영양소 예산
            </h3>
            <p className="text-xs text-slate-500">목표 칼로리 섭취량 준수 현황</p>
          </div>

          <button
            id="open-add-meal-btn"
            onClick={() => setIsAddModalOpen(true)}
            className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>식단 추가하기</span>
          </button>
        </div>

        {/* Calorie Stats Rings / Progress */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Main Calorie Gauge */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3 text-center sm:text-left">
            <div className="flex justify-between items-center text-xs font-bold text-slate-600">
              <span>섭취 칼로리</span>
              <span className="text-emerald-600 font-extrabold">{totalCalories.toLocaleString()} kcal</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  totalCalories > metrics.targetDailyCalories ? 'bg-red-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, caloriePercent)}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span>목표: {metrics.targetDailyCalories.toLocaleString()} kcal</span>
              <span className={`font-bold ${remainingCalories >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {remainingCalories >= 0 ? `${remainingCalories.toLocaleString()} kcal 남음` : `${Math.abs(remainingCalories).toLocaleString()} kcal 초과`}
              </span>
            </div>
          </div>

          {/* Macro Nutrient Gauges */}
          <div className="md:col-span-2 grid grid-cols-3 gap-3">
            {/* Carbohydrates */}
            <div className="bg-amber-50/60 border border-amber-200/80 p-3.5 rounded-xl space-y-1.5">
              <div className="flex justify-between items-center text-xs font-bold text-amber-900">
                <span>탄수화물</span>
                <span>{totalCarbs}g / {metrics.targetCarbsGrams}g</span>
              </div>
              <div className="w-full h-2 bg-amber-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (totalCarbs / metrics.targetCarbsGrams) * 100)}%` }}
                />
              </div>
            </div>

            {/* Protein */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 p-3.5 rounded-xl space-y-1.5">
              <div className="flex justify-between items-center text-xs font-bold text-emerald-900">
                <span>단백질</span>
                <span>{totalProtein}g / {metrics.targetProteinGrams}g</span>
              </div>
              <div className="w-full h-2 bg-emerald-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (totalProtein / metrics.targetProteinGrams) * 100)}%` }}
                />
              </div>
            </div>

            {/* Fat */}
            <div className="bg-indigo-50/60 border border-indigo-200/80 p-3.5 rounded-xl space-y-1.5">
              <div className="flex justify-between items-center text-xs font-bold text-indigo-900">
                <span>지방</span>
                <span>{totalFat}g / {metrics.targetFatGrams}g</span>
              </div>
              <div className="w-full h-2 bg-indigo-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, (totalFat / metrics.targetFatGrams) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Water Intake Tracker */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Droplets className="w-5 h-5 fill-blue-500" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800">오늘의 수분 섭취량</div>
              <div className="text-sm font-extrabold text-blue-600">
                {currentLog.waterIntakeMl} ml <span className="text-xs font-normal text-slate-400">/ 목표 2,000ml</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAddWater(250)}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              +250ml 한 잔
            </button>
            <button
              onClick={() => handleAddWater(500)}
              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              +500ml 텀블러
            </button>
            <button
              onClick={() => handleAddWater(-250)}
              className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs transition-colors cursor-pointer"
            >
              -250ml
            </button>
          </div>
        </div>
      </div>

      {/* Meal List Grouped by Meal Category */}
      <div className="space-y-4">
        {(['breakfast', 'lunch', 'dinner', 'snack'] as MealCategory[]).map((cat) => {
          const catMeals = currentLog.meals.filter((m) => m.category === cat);
          const catCalories = catMeals.reduce((sum, m) => sum + m.calories, 0);

          return (
            <div key={cat} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(cat)}
                  <h4 className="text-sm font-bold text-slate-900">{getCategoryName(cat)}</h4>
                  <span className="text-xs text-slate-400 font-medium">({catMeals.length}개)</span>
                </div>
                <span className="text-xs font-extrabold text-emerald-600">{catCalories} kcal</span>
              </div>

              {catMeals.length === 0 ? (
                <div className="text-xs text-slate-400 py-3 text-center border border-dashed border-slate-200 rounded-xl">
                  기록된 {getCategoryName(cat)} 식단이 없습니다.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {catMeals.map((meal) => (
                    <div
                      key={meal.id}
                      className="p-3.5 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl border border-slate-200/60 transition-all flex items-center justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{meal.name}</span>
                          <span className="text-[10px] text-slate-400 font-medium">{meal.amount}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span className="font-semibold text-emerald-700">{meal.calories} kcal</span>
                          <span>|</span>
                          <span>탄 {meal.carbsGrams}g</span>
                          <span>단 {meal.proteinGrams}g</span>
                          <span>지 {meal.fatGrams}g</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveMeal(meal.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                        title="식단 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Meal Preset & Custom Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-600" />
                식단 추가하기
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-6">
              {/* Category Filter & Search */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="다이어트 음식 검색 (예: 닭가슴살, 고구마, 계란...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
                  <button
                    onClick={() => setActiveCategoryFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                      activeCategoryFilter === 'all'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    전체
                  </button>
                  {(['breakfast', 'lunch', 'dinner', 'snack'] as MealCategory[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                        activeCategoryFilter === cat
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {getCategoryName(cat)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Presets Grid (1-Tap Add) */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  인기 다이어트 식단 프리셋 (클릭 시 원터치 추가)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        handleAddPreset(preset);
                        setIsAddModalOpen(false);
                      }}
                      className="p-3 bg-slate-50 hover:bg-emerald-50/80 hover:border-emerald-300 border border-slate-200 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-900">
                            {preset.name}
                          </span>
                          {preset.tags && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                              {preset.tags[0]}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {preset.calories} kcal | 탄 {preset.carbsGrams}g · 단 {preset.proteinGrams}g · 지 {preset.fatGrams}g ({preset.amount})
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Meal Manual Entry Form */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  직접 식단 입력하기
                </h4>
                <form onSubmit={handleAddCustomMeal} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">식사 분류</label>
                      <select
                        value={customMealCategory}
                        onChange={(e) => setCustomMealCategory(e.target.value as MealCategory)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                      >
                        <option value="breakfast">아침</option>
                        <option value="lunch">점심</option>
                        <option value="dinner">저녁</option>
                        <option value="snack">간식/보충제</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">음식 이름</label>
                      <input
                        type="text"
                        placeholder="예: 현미 닭가슴살 볶음밥"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">칼로리 (kcal)</label>
                      <input
                        type="number"
                        value={customCalories || ''}
                        onChange={(e) => setCustomCalories(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">탄수화물 (g)</label>
                      <input
                        type="number"
                        value={customCarbs || ''}
                        onChange={(e) => setCustomCarbs(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">단백질 (g)</label>
                      <input
                        type="number"
                        value={customProtein || ''}
                        onChange={(e) => setCustomProtein(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">지방 (g)</label>
                      <input
                        type="number"
                        value={customFat || ''}
                        onChange={(e) => setCustomFat(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    직접 입력 식단 등록
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

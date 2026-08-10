import React, { useState, useEffect } from 'react';
import { UserProfile, DailyLog, MealItem } from './types';
import { calculateBodyMetrics } from './utils/dietCalculations';
import {
  getStoredProfile,
  saveStoredProfile,
  getStoredDailyLogs,
  saveStoredDailyLogs,
} from './utils/localStorageStore';

import { Header } from './components/Header';
import { BodyConditionCard } from './components/BodyConditionCard';
import { TrajectoryChartSection } from './components/TrajectoryChartSection';
import { DailyMealTracker } from './components/DailyMealTracker';
import { ProgressHistory } from './components/ProgressHistory';
import { AiDietCoach } from './components/AiDietCoach';
import { AiBodyTransformation } from './components/AiBodyTransformation';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  // Load profile from localStorage via helper
  const [profile, setProfile] = useState<UserProfile>(() => getStoredProfile());

  // Load daily logs from localStorage via helper
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>(() => getStoredDailyLogs());

  const [activeTab, setActiveTab] = useState<'trajectory' | 'meals' | 'body' | 'transform' | 'history' | 'ai' | 'admin'>('trajectory');

  // Persist profile to localStorage
  useEffect(() => {
    saveStoredProfile(profile);
  }, [profile]);

  // Persist logs to localStorage
  useEffect(() => {
    saveStoredDailyLogs(dailyLogs);
  }, [dailyLogs]);

  // Dynamically calculated body metrics
  const metrics = calculateBodyMetrics(profile);

  // Update a single log by date
  const handleUpdateLog = (updatedLog: DailyLog) => {
    setDailyLogs((prev) => {
      const index = prev.findIndex((l) => l.date === updatedLog.date);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = updatedLog;
        return copy;
      } else {
        return [updatedLog, ...prev];
      }
    });
  };

  // Add meal to today's log (for AI analyzer or quick add)
  const handleAddMealToToday = (meal: MealItem) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find((l) => l.date === todayStr) || {
      date: todayStr,
      waterIntakeMl: 0,
      meals: [],
      exerciseCaloriesBurned: 0,
    };

    const updatedLog: DailyLog = {
      ...existingLog,
      meals: [...existingLog.meals, meal],
    };

    handleUpdateLog(updatedLog);
  };

  // Add manual weight entry
  const handleAddWeightLog = (dateStr: string, weightKg: number, notes?: string) => {
    const existingLog = dailyLogs.find((l) => l.date === dateStr) || {
      date: dateStr,
      waterIntakeMl: 0,
      meals: [],
      exerciseCaloriesBurned: 0,
    };

    const updatedLog: DailyLog = {
      ...existingLog,
      weightKg,
      notes: notes || existingLog.notes,
    };

    handleUpdateLog(updatedLog);

    // If date is today, update current weight in profile too
    if (dateStr === new Date().toISOString().split('T')[0]) {
      setProfile((prev) => ({
        ...prev,
        currentWeightKg: weightKg,
      }));
    }
  };

  // Log recommended exercise burned calories to today's log
  const handleLogExercise = (exerciseName: string, calories: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const existingLog = dailyLogs.find((l) => l.date === todayStr) || {
      date: todayStr,
      waterIntakeMl: 0,
      meals: [],
      exerciseCaloriesBurned: 0,
    };

    const updatedLog: DailyLog = {
      ...existingLog,
      exerciseCaloriesBurned: existingLog.exerciseCaloriesBurned + calories,
      notes: existingLog.notes
        ? `${existingLog.notes} / ${exerciseName} (${calories}kcal)`
        : `${exerciseName} (${calories}kcal) 완료!`,
    };

    handleUpdateLog(updatedLog);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Header & Sticky Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        metrics={metrics}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'trajectory' && (
          <TrajectoryChartSection profile={profile} metrics={metrics} />
        )}

        {activeTab === 'meals' && (
          <DailyMealTracker
            profile={profile}
            metrics={metrics}
            dailyLogs={dailyLogs}
            onUpdateLog={handleUpdateLog}
          />
        )}

        {activeTab === 'body' && (
          <BodyConditionCard
            profile={profile}
            onChangeProfile={setProfile}
            metrics={metrics}
            onLogExercise={handleLogExercise}
          />
        )}

        {activeTab === 'transform' && (
          <AiBodyTransformation
            profile={profile}
            metrics={metrics}
            onChangeProfile={setProfile}
          />
        )}

        {activeTab === 'history' && (
          <ProgressHistory
            profile={profile}
            dailyLogs={dailyLogs}
            onAddWeightLog={handleAddWeightLog}
          />
        )}

        {activeTab === 'ai' && (
          <AiDietCoach
            profile={profile}
            metrics={metrics}
            dailyLogs={dailyLogs}
            onAddMealToToday={handleAddMealToToday}
          />
        )}

        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      {/* Clean Modern Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-bold text-slate-600">핏트래커 (FitTracker)</span> — 과학적 칼로리 적자 계산기 & 체중 추이 트래커
          </div>
          <div className="text-[11px] text-slate-400">
            기초대사량(BMR) Mifflin-St Jeor 식 적용 · 체지방 1kg = 7,700 kcal 기준
          </div>
        </div>
      </footer>
    </div>
  );
}
